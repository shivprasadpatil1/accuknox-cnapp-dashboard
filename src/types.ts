export type WidgetType = 'donut' | 'bar' | 'empty' | 'text'

export interface ChartSlice {
  label: string
  value: number
  color: string
}

export interface Widget {
  id: string
  name: string
  type: WidgetType
  /** Shown for text widgets (user-added widgets carry their own text). */
  text?: string
  /** Centre label for donut widgets, e.g. "2 Total". */
  totalLabel?: string
  /** Headline for bar widgets, e.g. "1470 Total Vulnerabilities". */
  headline?: string
  data?: ChartSlice[]
}

export interface Category {
  id: string
  name: string
  /** Short tab label used in the Add Widget drawer, e.g. "CSPM". */
  tab: string
  widgets: Widget[]
}
