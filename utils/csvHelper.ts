import { RemunerationData } from '../types';

export const generateAndDownloadCsv = (data: RemunerationData[], originalFileName: string) => {
  // O formato segue o padrão solicitado: MES_ANO;VALOR;FGTS;FGTS_REC.;CONTRIBUICAO_SOCIAL;CONTRIBUICAO_SOCIAL_REC.
  const headers = ['MES_ANO', 'VALOR', 'FGTS', 'FGTS_REC.', 'CONTRIBUICAO_SOCIAL', 'CONTRIBUICAO_SOCIAL_REC.'];
  
  const csvRows = [
    headers.join(';'), 
    ...data.map(row => {
      // VALOR: Remuneração Calculada
      // FGTS: "S" (Sim, incide FGTS)
      // FGTS_REC.: "N" (Não recolhido/padrão para importação de cálculo de diferenças)
      // CONTRIBUICAO_SOCIAL: "S"
      // CONTRIBUICAO_SOCIAL_REC.: "N"
      return `"${row.mesAno}";"${row.valor}";"S";"N";"S";"N"`;
    })
  ];
  const csvString = csvRows.join('\r\n');

  // BOM for UTF-8 to ensure Excel opens it correctly
  const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
  const blob = new Blob([bom, csvString], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);

  const outputFileName = originalFileName.replace(/\.[^/.]+$/, "") + '_remuneracao.csv';
  link.setAttribute('download', outputFileName);
  
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};