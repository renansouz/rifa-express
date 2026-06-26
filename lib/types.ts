export interface Venda {
  id: string;
  nome: string;
  numeros: number[];
  valor_pago?: number;
  observacao?: string;
  criado_em: string;
}

export interface Sorteio {
  id: string;
  numero_sorteado: number;
  ganhador_nome: string;
  criado_em: string;
}

export interface Configuracao {
  total_numeros: number;
}