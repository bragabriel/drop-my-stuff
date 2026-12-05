export const CATEGORIES = [
  { id: 'eletronicos', label: 'Eletrônicos' },
  { id: 'casa', label: 'Casa' },
  { id: 'moda', label: 'Moda' },
  { id: 'musica', label: 'Música' },
  { id: 'livros', label: 'Livros' },
  { id: 'colecionaveis', label: 'Colecionáveis' },
  { id: 'beleza', label: 'Beleza' },
] as const satisfies ReadonlyArray<{ id: string; label: string }>;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export const CONDITIONS = ['lacrado', 'excelente', 'bom', 'regular', 'desgastado'] as const;

export type Condition = (typeof CONDITIONS)[number];

interface ConditionInfo {
  label: string;
  /** 5 = melhor estado, 1 = pior; usado pelo medidor de blocos na UI */
  rank: 5 | 4 | 3 | 2 | 1;
  description: string;
}

/** Maior rank possível — define quantos blocos o medidor de condição desenha. */
export const MAX_CONDITION_RANK = 5;

export const CONDITION_INFO: Record<Condition, ConditionInfo> = {
  lacrado: {
    label: 'Lacrado',
    rank: 5,
    description: 'Novo, ainda lacrado na embalagem original',
  },
  excelente: {
    label: 'Excelente',
    rank: 4,
    description: 'Como novo, sinais mínimos de uso',
  },
  bom: {
    label: 'Bom',
    rank: 3,
    description: 'Usado mas bem conservado',
  },
  regular: {
    label: 'Usado',
    rank: 2,
    description: 'Mostra desgaste mas totalmente funcional',
  },
  desgastado: {
    label: 'Gasto',
    rank: 1,
    description: 'Desgaste significativo mas ainda utilizável',
  },
};

export type Media =
  | { type: 'image'; src: string; alt: string }
  | { type: 'video'; src: string; poster: string; alt: string };

export interface Item {
  /** número do lote, exibido como "LOTE 07" */
  id: number;
  title: string;
  /** linha curta (max ~90 caracteres) para o card */
  summary: string;
  description: string;
  /** Omitido em itens ja vendidos, cujo valor nao e exibido. */
  price?: number;
  category: CategoryId;
  condition: Condition;
  media: Media[];
  sold?: boolean;
}
