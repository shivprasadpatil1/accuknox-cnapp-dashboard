import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import dashboardData from './data/dashboard.json'
import type { Category, Widget } from './types'

interface DashboardState {
  categories: Category[]
  /** Every widget that exists, so a removed widget can be re-added from the drawer. */
  catalog: Record<string, Widget[]>
  searchQuery: string
  setSearchQuery: (query: string) => void
  /** Returns false when the name already exists in that category. */
  addWidget: (categoryId: string, name: string, text: string) => boolean
  removeWidget: (categoryId: string, widgetId: string) => void
  /** Permanently deletes a user-created widget from dashboard and catalog. */
  deleteWidget: (categoryId: string, widgetId: string) => void
  toggleWidget: (categoryId: string, widget: Widget, visible: boolean) => void
  resetDashboard: () => void
}

function freshState() {
  const categories = structuredClone(dashboardData.categories) as Category[]
  return {
    categories,
    catalog: Object.fromEntries(
      categories.map((category) => [
        category.id,
        structuredClone(category.widgets),
      ]),
    ) as Record<string, Widget[]>,
  }
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      ...freshState(),
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),

      addWidget: (categoryId, name, text) => {
        const cleanName = name.trim()
        const cleanText = text.trim()
        const exists = (get().catalog[categoryId] ?? []).some(
          (widget) =>
            widget.name.trim().toLowerCase() === cleanName.toLowerCase(),
        )
        if (!cleanName || !cleanText || exists) return false

        const widget: Widget = {
          id: `custom-${Date.now()}`,
          name: cleanName,
          type: 'text',
          text: cleanText,
        }
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === categoryId
              ? { ...category, widgets: [...category.widgets, widget] }
              : category,
          ),
          catalog: {
            ...state.catalog,
            [categoryId]: [...(state.catalog[categoryId] ?? []), widget],
          },
        }))
        return true
      },

      removeWidget: (categoryId, widgetId) =>
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === categoryId
              ? {
                  ...category,
                  widgets: category.widgets.filter((w) => w.id !== widgetId),
                }
              : category,
          ),
        })),

      deleteWidget: (categoryId, widgetId) =>
        set((state) => ({
          categories: state.categories.map((category) =>
            category.id === categoryId
              ? {
                  ...category,
                  widgets: category.widgets.filter((w) => w.id !== widgetId),
                }
              : category,
          ),
          catalog: {
            ...state.catalog,
            [categoryId]: (state.catalog[categoryId] ?? []).filter(
              (w) => w.id !== widgetId,
            ),
          },
        })),

      toggleWidget: (categoryId, widget, visible) =>
        set((state) => ({
          categories: state.categories.map((category) => {
            if (category.id !== categoryId) return category
            if (visible) {
              if (category.widgets.some((w) => w.id === widget.id))
                return category
              return { ...category, widgets: [...category.widgets, widget] }
            }
            return {
              ...category,
              widgets: category.widgets.filter((w) => w.id !== widget.id),
            }
          }),
        })),

      resetDashboard: () => set({ ...freshState(), searchQuery: '' }),
    }),
    {
      name: 'cnapp-dashboard',
      // In tests there is no localStorage; fall back to a no-op store
      // instead of logging persist warnings.
      storage: createJSONStorage(() =>
        typeof localStorage !== 'undefined'
          ? localStorage
          : {
              getItem: () => null,
              setItem: () => undefined,
              removeItem: () => undefined,
            },
      ),
      version: 1,
      // Only the user's layout is saved; the search text is not.
      partialize: (state) => ({
        categories: state.categories,
        catalog: state.catalog,
      }),
    },
  ),
)
