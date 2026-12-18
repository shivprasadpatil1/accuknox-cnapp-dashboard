import { ArcElement, Chart as ChartJS, Tooltip } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import type { Widget } from '../types'

ChartJS.register(ArcElement, Tooltip)

interface Props {
  widget: Widget
  onRemove: () => void
}

function DonutBody({ widget }: { widget: Widget }) {
  const data = widget.data ?? []
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
        <Doughnut
          data={{
            labels: data.map((slice) => slice.label),
            datasets: [
              {
                data: data.map((slice) => slice.value),
                backgroundColor: data.map((slice) => slice.color),
                borderWidth: 2,
                borderColor: '#ffffff',
              },
            ],
          }}
          options={{
            cutout: '72%',
            plugins: { legend: { display: false } },
            maintainAspectRatio: false,
          }}
        />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="text-center text-xs font-semibold text-slate-700">
            {widget.totalLabel}
          </span>
        </div>
      </div>
      <ul className="min-w-0 space-y-1.5 text-xs text-slate-600">
        {data.map((slice) => (
          <li key={slice.label} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: slice.color }}
            />
            {slice.label} ({slice.value})
          </li>
        ))}
      </ul>
    </div>
  )
}

function BarBody({ widget }: { widget: Widget }) {
  const data = widget.data ?? []
  const total = data.reduce((sum, slice) => sum + slice.value, 0) || 1
  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-slate-800">
        {widget.headline}
      </p>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
        {data
          .filter((slice) => slice.value > 0)
          .map((slice) => (
            <div
              key={slice.label}
              title={`${slice.label}: ${slice.value}`}
              style={{
                width: `${(slice.value / total) * 100}%`,
                backgroundColor: slice.color,
              }}
            />
          ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-600">
        {data.map((slice) => (
          <li key={slice.label} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: slice.color }}
            />
            {slice.label} ({slice.value})
          </li>
        ))}
      </ul>
    </div>
  )
}

function EmptyBody() {
  return (
    <div className="flex h-24 flex-col items-center justify-center gap-2 text-slate-400 sm:h-28">
      <svg
        className="h-9 w-9"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 3v18h18M8 16v-5m4 5V8m4 8v-3"
        />
      </svg>
      <p className="text-xs">No Graph data available!</p>
    </div>
  )
}

export default function WidgetCard({ widget, onRemove }: Props) {
  return (
    <article className="relative flex min-h-44 w-[78vw] max-w-80 shrink-0 snap-start flex-col rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200 sm:min-h-52 sm:w-auto sm:max-w-none sm:p-4">
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${widget.name}`}
        className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full text-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
      >
        ×
      </button>
      <h3 className="mb-3 break-words pr-10 text-sm font-semibold text-slate-800 sm:mb-4">
        {widget.name}
      </h3>
      <div className="flex flex-1 items-center">
        {widget.type === 'donut' && <DonutBody widget={widget} />}
        {widget.type === 'bar' && (
          <div className="w-full">
            <BarBody widget={widget} />
          </div>
        )}
        {widget.type === 'empty' && (
          <div className="w-full">
            <EmptyBody />
          </div>
        )}
        {widget.type === 'text' && (
          <p className="break-words text-sm leading-relaxed text-slate-600">
            {widget.text || 'No text added for this widget.'}
          </p>
        )}
      </div>
    </article>
  )
}
