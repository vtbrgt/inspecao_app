export type Situacao = 'conforme' | 'nao_conforme' | 'nao_se_aplica';

export const SITUACOES: { value: Situacao; label: string }[] = [
  { value: 'conforme', label: 'Conforme' },
  { value: 'nao_conforme', label: 'Não conforme' },
  { value: 'nao_se_aplica', label: 'Não se aplica' },
];

export function situacaoLabel(situacao: Situacao): string {
  return SITUACOES.find((s) => s.value === situacao)?.label ?? situacao;
}

export type InspectionStatus = 'em_andamento' | 'finalizada';

/** Cabeçalho da inspeção. */
export interface Inspection {
  id: string;
  empresa: string;
  identificacaoLocal: string;
  unidade: string;
  status: InspectionStatus;
  criadoEm: string; // ISO date
  finalizadoEm: string | null; // ISO date
}

/** Cada ponto verificado durante a inspeção. */
export interface InspectionItem {
  id: string;
  inspectionId: string;
  local: string;
  subLocal: string;
  risco: string;
  situacao: Situacao;
  observacao: string;
  imagens: string[];
  criadoEm: string; // ISO date
}

/** Inspeção com seus itens carregados. */
export interface InspectionWithItems extends Inspection {
  itens: InspectionItem[];
}

/** Payload usado ao criar uma nova inspeção. */
export type NewInspectionInput = Pick<
  Inspection,
  'empresa' | 'identificacaoLocal' | 'unidade'
>;

/** Payload usado ao adicionar um item à inspeção. */
export type NewInspectionItemInput = Omit<
  InspectionItem,
  'id' | 'inspectionId' | 'criadoEm'
>;
