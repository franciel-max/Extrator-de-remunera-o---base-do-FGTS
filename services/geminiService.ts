
import { GoogleGenAI, Type } from "@google/genai";
import { fileToGenerativePart } from '../utils/fileHelper';
import { DepositEntry } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const processFgtsStatement = async (file: File): Promise<DepositEntry[]> => {
    const imagePart = await fileToGenerativePart(file);
    const model = "gemini-2.5-flash";

    const prompt = `Analise este extrato de FGTS em PDF. Sua tarefa é extrair todas as transações que representam um depósito de FGTS. Procure por linhas contendo "DEPOSITO" ou "DEPOSITO EM ATRASO".

Para cada transação de depósito encontrada, extraia as seguintes informações:
1.  O mês da transação (como um número de 1 a 12).
2.  O ano da transação (como um número de 4 dígitos).
3.  O valor da transação da coluna "VALOR" (como um número, usando ponto como separador decimal).

Ignore todas as outras linhas que não sejam depósitos, como "CREDITO DE JAM", "SAQUE", "SALDO ANTERIOR", etc.

Retorne os dados EXCLUSIVAMENTE como um array de objetos JSON. Não inclua nenhuma outra explicação ou texto em sua resposta. Apenas o array JSON.`;

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            mes: { type: Type.INTEGER, description: "Número do mês da transação (ex: 10 para Outubro)" },
                            ano: { type: Type.INTEGER, description: "Ano da transação (ex: 2012)" },
                            valor: { type: Type.NUMBER, description: "Valor numérico do depósito" }
                        },
                        required: ["mes", "ano", "valor"]
                    }
                }
            }
        });

        const jsonText = response.text.trim();
        const data = JSON.parse(jsonText);
        return data as DepositEntry[];

    } catch (e) {
        console.error("Erro ao chamar ou processar a resposta da API Gemini:", e);
        throw new Error("Não foi possível analisar o extrato. Verifique se o arquivo é um extrato de FGTS válido e tente novamente.");
    }
};
