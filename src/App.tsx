import { useMemo, useState } from 'react'
import AddWidgetDrawer from './components/AddWidgetDrawer'
import WidgetCard from './components/WidgetCard'
import { useDashboardStore } from './store'

export default function App() {
  const categories = useDashboardStore((state) => state.categories)
  const searchQuery = useDashboardStore((state) => state.searchQuery)
  const setSearchQuery = useDashboardStore((state) => state.setSearchQuery)
  const removeWidget = useDashboardStore((state) => state.removeWidget)
  const resetDashboard = useDashboardStore((state) => state.resetDashboard)

  const [drawerCategoryId, setDrawerCategoryId] = useState<string | null>(null)

  const query = searchQuery.trim().toLowerCase()
  const visibleCategories = useMemo(() => {
    if (!query) return categories
    return categories
      .map((category) => ({
        ...category,
        widgets: category.widgets.filter(
          (widget) =>
            widget.name.toLowerCase().includes(query) ||
            (widget.text ?? '').toLowerCase().includes(query),
        ),
      }))
      .filter((category) => category.widgets.length > 0)
  }, [categories, query])

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <nav className="text-sm text-slate-500" aria-label="Breadcrumb">
            Home <span className="mx-1 text-slate-300">&gt;</span>{' '}
            <span className="font-medium text-blue-700">Dashboard V2</span>
          </nav>
          <div className="relative ml-auto w-full max-w-md sm:w-80">
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search anything..."
              aria-label="Search widgets"
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pl-9 pr-11 text-base outline-none sm:text-sm focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
            <svg
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="m20 20-3.5-3.5" />
            </svg>
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold text-slate-900">CNAPP Dashboard</h1>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerCategoryId(categories[0].id)}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
            >
              Add Widget +
            </button>
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    'Reset the dashboard to its original layout? Your added and hidden widgets will be restored to the default.',
                  )
                ) {
                  resetDashboard()
                }
              }}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
            >
              Reset dashboard
            </button>
          </div>
        </div>

        {query && (
          <p className="mt-4 text-sm text-slate-500" aria-live="polite">
            {visibleCategories.reduce(
              (total, category) => total + category.widgets.length,
              0,
            )}{' '}
            widget(s) matching “{searchQuery.trim()}” across all categories.
          </p>
        )}

        {visibleCategories.length === 0 ? (
          <div className="mt-10 rounded-xl bg-white p-10 text-center text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
            No widget matches “{searchQuery.trim()}”. Try another search.
          </div>
        ) : (
          visibleCategories.map((category) => (
            <section key={category.id} className="mt-6 sm:mt-8">
              <h2 className="text-sm font-bold text-slate-800">
                {category.name}
              </h2>
              <div className="-mx-4 mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
                {category.widgets.map((widget) => (
                  <WidgetCard
                    key={widget.id}
                    widget={widget}
                    onRemove={() => removeWidget(category.id, widget.id)}
                  />
                ))}
                {!query && (
                  <button
                    type="button"
                    onClick={() => setDrawerCategoryId(category.id)}
                    className="flex min-h-44 w-[62vw] max-w-60 shrink-0 snap-start items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white/60 text-sm font-medium text-slate-500 transition hover:border-blue-400 hover:text-blue-700 sm:min-h-52 sm:w-auto sm:max-w-none"
                  >
                    + Add Widget
                  </button>
                )}
              </div>
            </section>
          ))
        )}
      </main>

      {drawerCategoryId && (
        <AddWidgetDrawer
          initialCategoryId={drawerCategoryId}
          onClose={() => setDrawerCategoryId(null)}
        />
      )}
    </div>
  )
}
