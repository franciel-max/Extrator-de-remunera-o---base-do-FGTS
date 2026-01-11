
export interface DepositEntry {
  mes: number;
  ano: number;
  valor: number;
}

export interface RemunerationData {
  mesAno: string; // Format: "MM/YYYY"
  valor: string; // Format: "1.234,56"
  fgtsDepositado: string; // Format: "123,45"
}

export interface SummaryData {
  period: string;
  totalMonths: number;
  averageRemuneration: string;
  totalRemuneration: string;
}
