import { beforeEach, describe, expect, it } from 'vitest'
import { useDashboardStore } from './store'

const state = () => useDashboardStore.getState()
const category = (id: string) =>
  state().categories.find((item) => item.id === id)!

describe('dashboard store', () => {
  beforeEach(() => state().resetDashboard())

  it('starts from the JSON categories, including Ticket', () => {
    expect(state().categories.map((item) => item.tab)).toEqual([
      'CSPM',
      'CWPP',
      'Image',
      'Ticket',
    ])
  })

  it('adds a widget and rejects a duplicate name in the same category', () => {
    expect(state().addWidget('cspm', 'My Widget', 'Some text')).toBe(true)
    expect(category('cspm').widgets.some((w) => w.name === 'My Widget')).toBe(
      true,
    )
    expect(state().addWidget('cspm', 'my widget', 'Again')).toBe(false)
    expect(state().addWidget('cspm', 'Empty Text', '   ')).toBe(false)
  })

  it('removes a widget and brings it back through the catalog toggle', () => {
    const widget = category('cspm').widgets[0]
    state().removeWidget('cspm', widget.id)
    expect(category('cspm').widgets.some((w) => w.id === widget.id)).toBe(false)

    state().toggleWidget('cspm', widget, true)
    expect(category('cspm').widgets.some((w) => w.id === widget.id)).toBe(true)
  })

  it('permanently deletes a custom widget from dashboard and catalog', () => {
    state().addWidget('cspm', 'My Test Widget', 'Manual test')
    const widget = category('cspm').widgets.find(
      (w) => w.name === 'My Test Widget',
    )!

    // Cross-remove only hides it; the catalog entry stays for re-adding.
    state().removeWidget('cspm', widget.id)
    expect(
      (state().catalog['cspm'] ?? []).some((w) => w.id === widget.id),
    ).toBe(true)

    // Permanent delete removes the catalog entry too, freeing the name.
    state().deleteWidget('cspm', widget.id)
    expect(
      (state().catalog['cspm'] ?? []).some((w) => w.id === widget.id),
    ).toBe(false)
    expect(state().addWidget('cspm', 'My Test Widget', 'Again')).toBe(true)
  })

  it('reset restores the original JSON layout', () => {
    state().addWidget('ticket', 'Temporary', 'Will be reset')
    state().resetDashboard()
    expect(
      category('ticket').widgets.some((w) => w.name === 'Temporary'),
    ).toBe(false)
    expect(category('ticket').widgets).toHaveLength(2)
  })
})
