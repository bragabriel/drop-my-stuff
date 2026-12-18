import { useMemo, useState } from 'react'
import type { Item } from '../types/item'
import { ITEMS } from '../data/items'
import ItemCard from './ItemCard'
import FilterBar, { SORT_OPTIONS } from './FilterBar'
import type { SortOrder } from './FilterBar'
import './Showcase.css'

const SORT_PARAM = 'ordenar'

function readSortFromUrl(): SortOrder {
  const value = new URLSearchParams(window.location.search).get(SORT_PARAM)
  const match = SORT_OPTIONS.find((option) => option === value)
  return match ?? 'recentes'
}

function writeSortToUrl(sortOrder: SortOrder): void {
  const url = new URL(window.location.href)
  if (sortOrder === 'recentes') {
    url.searchParams.delete(SORT_PARAM)
  } else {
    url.searchParams.set(SORT_PARAM, sortOrder)
  }
  window.history.replaceState(null, '', url)
}

function Showcase() {
  const [sortOrder, setSortOrder] = useState<SortOrder>(() => readSortFromUrl())
  const [hideSold, setHideSold] = useState(false)

  const visibleItems = useMemo(() => {
    const filtered = ITEMS.filter((item) => !hideSold || item.sold !== true)

    // Disponíveis primeiro, vendidos por último; preço só ordena dentro do
    // grupo disponível, já que itens vendidos não exibem preço.
    const available: Item[] = []
    const sold: Item[] = []
    for (const item of filtered) {
      if (item.sold === true) {
        sold.push(item)
      } else {
        available.push(item)
      }
    }

    if (sortOrder === 'menor-preco') {
      available.sort((a, b) => (a.price ?? 0) - (b.price ?? 0))
    } else if (sortOrder === 'maior-preco') {
      available.sort((a, b) => (b.price ?? 0) - (a.price ?? 0))
    }

    return [...available, ...sold]
  }, [sortOrder, hideSold])

  const soldCount = useMemo(() => visibleItems.filter((item) => item.sold === true).length, [visibleItems])

  function handleSortChange(order: SortOrder) {
    setSortOrder(order)
    writeSortToUrl(order)
  }

  return (
    <section className="showcase" aria-labelledby="showcase-title">
      <div className="showcase__header">
        <h2 className="showcase__title" id="showcase-title">
          Dá uma olhada
        </h2>
        <p className="showcase__meta" aria-live="polite">
          {visibleItems.length} {visibleItems.length === 1 ? 'coisa' : 'coisas'} · {soldCount}{' '}
          {soldCount === 1 ? 'já foi' : 'já foram'}
        </p>
      </div>

      <FilterBar
        sortOrder={sortOrder}
        hideSold={hideSold}
        onSortChange={handleSortChange}
        onHideSoldToggle={() => setHideSold((value) => !value)}
      />

      {visibleItems.length > 0 ? (
        <ul className="showcase__grid" role="list">
          {visibleItems.map((item) => (
            <li key={item.id} className="showcase__grid-item">
              <ItemCard item={item} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="showcase__empty">
          <p>Não tem nada aqui nesse filtro.</p>
          <button type="button" className="showcase__empty-action" onClick={() => setHideSold(false)}>
            Ver tudo
          </button>
        </div>
      )}
    </section>
  )
}

export default Showcase
