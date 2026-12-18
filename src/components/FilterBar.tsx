import './FilterBar.css'

export const SORT_OPTIONS = ['recentes', 'menor-preco', 'maior-preco'] as const

export type SortOrder = (typeof SORT_OPTIONS)[number]

const SORT_LABELS: Record<SortOrder, string> = {
  recentes: 'Mais recentes',
  'menor-preco': 'Menor preço',
  'maior-preco': 'Maior preço',
}

interface FilterBarProps {
  sortOrder: SortOrder
  hideSold: boolean
  onSortChange: (sortOrder: SortOrder) => void
  onHideSoldToggle: () => void
}

function FilterBar({ sortOrder, hideSold, onSortChange, onHideSoldToggle }: FilterBarProps) {
  return (
    <div className="filter-bar">
      <label className="filter-bar__sort">
        <span className="filter-bar__sort-label">Ordenar por</span>
        <select
          className="filter-bar__select"
          value={sortOrder}
          onChange={(event) => onSortChange(event.target.value as SortOrder)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {SORT_LABELS[option]}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className="filter-bar__toggle"
        aria-pressed={hideSold}
        onClick={onHideSoldToggle}
      >
        <span className="filter-bar__toggle-box" aria-hidden="true" />
        Esconder vendidos
      </button>
    </div>
  )
}

export default FilterBar
