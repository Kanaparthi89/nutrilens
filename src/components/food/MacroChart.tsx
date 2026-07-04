import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import { buildMacroPieData, buildNutritionBarData } from '@/utils/nutrition'
import type { Nutriments } from '@/types'

interface Props {
  nutriments: Nutriments
}

interface TooltipPayload {
  name: string
  value: number
  payload: { color: string; unit?: string }
}

function PieTooltip({ active, payload }: { active?: boolean; payload?: TooltipPayload[] }) {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="card px-3 py-2 text-xs shadow-lg">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full" style={{ background: d.payload.color }} />
        <span className="font-medium text-slate-700 dark:text-slate-200">{d.name}</span>
      </div>
      <p className="text-slate-500 dark:text-slate-400 mt-0.5">{d.value}g</p>
    </div>
  )
}

function BarTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayload[]; label?: string }) {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div className="card px-3 py-2 text-xs shadow-lg">
      <p className="font-medium text-slate-700 dark:text-slate-200 mb-0.5">{label}</p>
      <p className="text-slate-500 dark:text-slate-400">
        {d.value} {d.payload.unit ?? 'g'}
      </p>
    </div>
  )
}

export function MacroPieChart({ nutriments }: Props) {
  const data = buildMacroPieData(nutriments)
  if (!data.length) return null
  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-4">
        Macro breakdown
      </h3>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Pie */}
        <div className="w-40 h-40 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%" cy="50%"
                innerRadius={44} outerRadius={66}
                paddingAngle={2}
                dataKey="value"
                strokeWidth={0}
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<PieTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Legend */}
        <div className="flex flex-col gap-2 flex-1">
          {data.map(d => {
            const pct = total > 0 ? ((d.value / total) * 100).toFixed(0) : 0
            return (
              <div key={d.name} className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: d.color }} />
                <span className="text-sm text-slate-600 dark:text-slate-300 flex-1">{d.name}</span>
                <span className="text-xs font-mono text-slate-500 dark:text-slate-400">{d.value}g</span>
                <span className="text-xs font-semibold w-10 text-right" style={{ color: d.color }}>
                  {pct}%
                </span>
              </div>
            )
          })}
          <div className="mt-1 pt-2 border-t border-slate-100 dark:border-slate-700 flex justify-between text-xs text-slate-400">
            <span>Total macros</span>
            <span className="font-mono">{total.toFixed(1)}g</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export function NutritionBarChart({ nutriments }: Props) {
  const data = buildNutritionBarData(nutriments)

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-4">
        Nutrient amounts <span className="text-slate-400 font-normal">per 100g</span>
      </h3>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--tw-border-opacity,1)" className="stroke-slate-100 dark:stroke-slate-700" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: 'currentColor' }}
            className="text-slate-500"
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: 'currentColor' }}
            className="text-slate-400"
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={48}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
