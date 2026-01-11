
import React from 'react';
import { RemunerationData, SummaryData } from '../types';
import { generateAndDownloadCsv } from '../utils/csvHelper';
import { DownloadIcon, FileIcon, ResetIcon } from './Icons';

interface ResultsDisplayProps {
  data: RemunerationData[];
  fileName: string;
  onReset: () => void;
  summary: SummaryData;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ data, fileName, onReset, summary }) => {
  const handleDownload = () => {
    generateAndDownloadCsv(data, fileName);
  };

  return (
    <div className="flex flex-col items-center">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Processamento Concluído!</h2>
      <div className="w-full bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <FileIcon />
          <span className="ml-3 font-medium text-gray-700 truncate">{fileName}</span>
        </div>
      </div>
      
      <div className="w-full mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-lg text-gray-800 mb-3">Resumo da Análise</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-3 bg-white rounded-md shadow-sm">
            <p className="text-gray-500">Período Analisado</p>
            <p className="font-semibold text-gray-900">{summary.period}</p>
          </div>
          <div className="p-3 bg-white rounded-md shadow-sm">
            <p className="text-gray-500">Total de Meses</p>
            <p className="font-semibold text-gray-900">{summary.totalMonths}</p>
          </div>
          <div className="p-3 bg-white rounded-md shadow-sm">
            <p className="text-gray-500">Remuneração Média</p>
            <p className="font-semibold text-green-700">{summary.averageRemuneration}</p>
          </div>
          <div className="p-3 bg-white rounded-md shadow-sm">
            <p className="text-gray-500">Remuneração Total</p>
            <p className="font-semibold text-green-700">{summary.totalRemuneration}</p>
          </div>
        </div>
      </div>

      <div className="w-full mb-6">
        <h3 className="font-semibold text-lg text-gray-700 mb-2">Pré-visualização dos Dados</h3>
        <div className="overflow-auto rounded-lg border border-gray-200" style={{maxHeight: '200px'}}>
            <table className="w-full text-sm text-left text-gray-600">
                <thead className="text-xs text-gray-700 uppercase bg-gray-100 sticky top-0">
                    <tr>
                        <th scope="col" className="px-6 py-3">Mês/Ano</th>
                        <th scope="col" className="px-6 py-3 text-right">Remuneração (R$)</th>
                        <th scope="col" className="px-6 py-3 text-right">FGTS Depositado (R$)</th>
                    </tr>
                </thead>
                <tbody>
                    {data.slice(0, 10).map((row, index) => (
                        <tr key={index} className="bg-white border-b hover:bg-gray-50">
                            <td className="px-6 py-3 font-medium text-gray-900 whitespace-nowrap">{row.mesAno}</td>
                            <td className="px-6 py-3 text-right font-mono">{row.valor}</td>
                            <td className="px-6 py-3 text-right font-mono">{row.fgtsDepositado}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        {data.length > 10 && <p className="text-xs text-center text-gray-500 mt-2">Mostrando 10 de {data.length} registros.</p>}
      </div>

      <div className="w-full flex flex-col sm:flex-row gap-4">
        <button
          onClick={handleDownload}
          className="w-full flex-1 bg-green-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-green-700 transition-colors duration-300 flex items-center justify-center gap-2"
        >
          <DownloadIcon />
          Baixar Planilha CSV
        </button>
        <button
          onClick={onReset}
          className="w-full sm:w-auto bg-gray-200 text-gray-700 font-bold py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors duration-300 flex items-center justify-center gap-2"
        >
          <ResetIcon />
          Analisar Outro
        </button>
      </div>
    </div>
  );
};
