import { useEffect, useMemo, useState } from 'react'
import { useDashboardStore } from '../store'

interface Props {
  /** Category the drawer was opened from. */
  initialCategoryId: string
  onClose: () => void
}

export default function AddWidgetDrawer({ initialCategoryId, onClose }: Props) {
  const categories = useDashboardStore((state) => state.categories)
  const catalog = useDashboardStore((state) => state.catalog)
  const addWidget = useDashboardStore((state) => state.addWidget)
  const toggleWidget = useDashboardStore((state) => state.toggleWidget)
  const deleteWidget = useDashboardStore((state) => state.deleteWidget)

  const [activeTab, setActiveTab] = useState(
    () =>
      categories.find((category) => category.id === initialCategoryId)?.tab ??
      categories[0]?.tab,
  )
  const [newName, setNewName] = useState('')
  const [newText, setNewText] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const activeCategory = useMemo(
    () => categories.find((category) => category.tab === activeTab),
    [categories, activeTab],
  )

  const handleConfirm = () => {
    const name = newName.trim()
    const text = newText.trim()
    if (activeCategory && (name || text)) {
      if (!name) {
        setError('Please enter a widget name.')
        return
      }
      if (!text) {
        setError('Please enter widget text, or clear the name to skip creating a widget.')
        return
      }
      const duplicate = (catalog[activeCategory.id] ?? []).some(
        (widget) => widget.name.trim().toLowerCase() === name.toLowerCase(),
      )
      if (duplicate) {
        setError('A widget with this name already exists in this category.')
        return
      }
    }
    if (activeCategory && name) {
      addWidget(activeCategory.id, name, text)
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-40">
      <button
        type="button"
        aria-label="Close add widget panel"
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/40"
      />
      <aside role="dialog" aria-modal="true" aria-label="Add Widget" className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <header className="flex items-center justify-between bg-slate-800 px-5 py-4 text-white">
          <h2 className="text-sm font-semibold">Add Widget</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-3 flex h-11 w-11 items-center justify-center text-lg leading-none text-slate-300 hover:text-white"
          >
            ×
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="text-sm text-slate-600">
            Personalise your dashboard by adding the following widget.
            Uncheck a widget to hide it from the dashboard instantly.
          </p>

          <div className="mt-4 flex gap-1 border-b border-slate-200">
            {categories.map((category) => category.tab).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => { setActiveTab(tab); setError('') }}
                  className={`min-h-11 px-3 py-2 text-sm font-medium transition ${
                    activeTab === tab
                      ? 'border-b-2 border-blue-600 text-blue-700'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab}
                </button>
              ),
            )}
          </div>

          {activeCategory ? (
            <>
              <ul className="mt-3 divide-y divide-slate-100">
                {(catalog[activeCategory.id] ?? []).map((widget) => (
                  <li
                    key={widget.id}
                    className="flex items-center gap-1 rounded-lg px-2 hover:bg-slate-50"
                  >
                    <label className="flex flex-1 cursor-pointer items-center gap-3 py-3 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={activeCategory.widgets.some(
                          (visible) => visible.id === widget.id,
                        )}
                        onChange={(event) =>
                          toggleWidget(
                            activeCategory.id,
                            widget,
                            event.target.checked,
                          )
                        }
                        className="h-4 w-4 accent-blue-600"
                      />
                      <span className="min-w-0 break-words">{widget.name}</span>
                    </label>
                    {widget.id.startsWith('custom-') && (
                      <button
                        type="button"
                        aria-label={`Delete ${widget.name} permanently`}
                        title="Delete permanently"
                        onClick={() =>
                          deleteWidget(activeCategory.id, widget.id)
                        }
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth="2"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M19 7l-.9 12.1A2 2 0 0 1 16.1 21H7.9a2 2 0 0 1-2-1.9L5 7m5 4v6m4-6v6M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-semibold text-slate-800">
                  Create a new widget in {activeCategory.name}
                </h3>
                <label className="mt-3 block text-xs font-medium text-slate-500">
                  Widget name
                  <input
                    value={newName}
                    onChange={(event) => { setNewName(event.target.value); setError('') }}
                    maxLength={60}
                    placeholder="e.g. Open Tickets"
                    className="mt-1 w-full rounded-lg border border-slate-300 min-h-11 px-3 py-2 text-base text-slate-800 outline-none sm:text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <label className="mt-3 block text-xs font-medium text-slate-500">
                  Widget text
                  <textarea
                    value={newText}
                    onChange={(event) => { setNewText(event.target.value); setError('') }}
                    maxLength={300}
                    placeholder="Text to show inside the widget"
                    rows={3}
                    className="mt-1 w-full resize-none rounded-lg border border-slate-300 min-h-11 px-3 py-2 text-base text-slate-800 outline-none sm:text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </label>
                <p className="mt-1 text-right text-xs text-slate-400">
                  {newText.length}/300
                </p>
                {error && (
                  <p role="alert" className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className="mt-6 text-sm text-slate-500">
              No widgets available in this section yet.
            </p>
          )}
        </div>

        <footer className="flex justify-end gap-3 border-t border-slate-200 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="min-h-11 rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
          >
            Confirm
          </button>
        </footer>
      </aside>
    </div>
  )
}
