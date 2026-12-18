import type { Category } from './types'

/**
 * Builds the downloadable dashboard JSON from the current layout,
 * in the same shape as src/data/dashboard.json. Widgets the user
 * added are included; hidden widgets are not part of the layout.
 */
export function buildDashboardExport(categories: Category[]) {
  return {
    categories: categories.map((category) => ({
      id: category.id,
      name: category.name,
      tab: category.tab,
      widgets: category.widgets,
    })),
  }
}

export function downloadDashboardJson(categories: Category[]) {
  const json = JSON.stringify(buildDashboardExport(categories), null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'dashboard.json'
  link.click()
  URL.revokeObjectURL(url)
}
