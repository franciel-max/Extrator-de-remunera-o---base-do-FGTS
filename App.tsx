
import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { ResultsDisplay } from './components/ResultsDisplay';
import { Spinner } from './components/Spinner';
import { processFgtsStatement } from './services/geminiService';
import { RemunerationData, SummaryData } from './types';
import { HeaderIcon } from './components/Icons';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [remunerationData, setRemunerationData] = useState<RemunerationData[] | null>(null);
  const [summary, setSummary] = useState<SummaryData | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
    setRemunerationData(null);
    setSummary(null);
    processFile(selectedFile);
  };

  const processFile = useCallback(async (fileToProcess: File) => {
    setIsLoading(true);
    setError(null);
    setRemunerationData(null);
    setSummary(null);

    try {
      const deposits = await processFgtsStatement(fileToProcess);

      if (!deposits || deposits.length === 0) {
        setError("Nenhum depósito de FGTS foi encontrado no extrato. Por favor, verifique o arquivo.");
        setIsLoading(false);
        setFile(null);
        return;
      }

      // Sort deposits by date to establish the full time range
      deposits.sort((a, b) => {
        if (a.ano !== b.ano) return a.ano - b.ano;
        return a.mes - b.mes;
      });

      const startDate = new Date(deposits[0].ano, deposits[0].mes - 1, 1);
      const endDate = new Date(deposits[deposits.length - 1].ano, deposits[deposits.length - 1].mes - 1, 1);

      const remunerationMap = new Map<string, { remuneration: number, deposit: number }>();
      deposits.forEach(deposit => {
        const key = `${deposit.ano}-${String(deposit.mes).padStart(2, '0')}`;
        const remuneration = (deposit.valor / 8) * 100;
        const existingEntry = remunerationMap.get(key) || { remuneration: 0, deposit: 0 };
        remunerationMap.set(key, {
            remuneration: existingEntry.remuneration + remuneration,
            deposit: existingEntry.deposit + deposit.valor,
        });
      });

      const finalData: RemunerationData[] = [];
      let currentDate = new Date(startDate);
      
      while (currentDate <= endDate) {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth() + 1;
        const key = `${year}-${String(month).padStart(2, '0')}`;
        
        const entry = remunerationMap.get(key) || { remuneration: 0.00, deposit: 0.00 };

        finalData.push({
          mesAno: `${String(month).padStart(2, '0')}/${year}`,
          valor: entry.remuneration.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
          fgtsDepositado: entry.deposit.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        });

        currentDate.setMonth(currentDate.getMonth() + 1);
      }
      
      setRemunerationData(finalData);

      if (finalData.length > 0) {
        const totalRemunerationValue = finalData.reduce((acc, curr) => {
          const numericValue = parseFloat(curr.valor.replace(/\./g, '').replace(',', '.'));
          return acc + numericValue;
        }, 0);

        const averageRemunerationValue = totalRemunerationValue / finalData.length;

        const summaryData: SummaryData = {
          period: `De ${finalData[0].mesAno} até ${finalData[finalData.length - 1].mesAno}`,
          totalMonths: finalData.length,
          totalRemuneration: totalRemunerationValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
          averageRemuneration: averageRemunerationValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
        };
        setSummary(summaryData);
      }


    } catch (e: any) {
      setError(e.message || "Ocorreu um erro inesperado ao processar o arquivo.");
      setFile(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleReset = () => {
    setFile(null);
    setRemunerationData(null);
    setError(null);
    setIsLoading(false);
    setSummary(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50 font-sans">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex justify-center items-center gap-4 mb-2">
            <HeaderIcon />
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">Extrator de Remuneração FGTS</h1>
          </div>
          <p className="text-gray-600 text-lg">
            Faça o upload do seu extrato de FGTS em PDF para gerar uma planilha de remuneração.
          </p>
        </header>

        <main className="bg-white rounded-xl shadow-lg p-6 sm:p-8 border border-gray-200">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-64">
              <Spinner />
              <p className="mt-4 text-lg text-gray-700 font-semibold">Analisando seu extrato...</p>
              <p className="text-gray-500">Isso pode levar alguns instantes.</p>
            </div>
          ) : error ? (
            <div className="text-center h-64 flex flex-col justify-center items-center">
              <p className="text-red-600 font-semibold mb-4">{error}</p>
              <button
                onClick={handleReset}
                className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition-colors duration-300"
              >
                Tentar Novamente
              </button>
            </div>
          ) : remunerationData && file && summary ? (
            <ResultsDisplay
              data={remunerationData}
              fileName={file.name}
              onReset={handleReset}
              summary={summary}
            />
          ) : (
            <FileUpload onFileSelect={handleFileSelect} />
          )}
        </main>
        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} FGTS Extractor. Todos os direitos reservados.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
