'use client'
import { motion } from 'framer-motion'

export default function MetricBar({ label, value, icon: Icon, invert = false, description }) {
  const displayValue = invert ? 100 - value : value
  const color = displayValue >= 75 ? 'from-emerald-500 to-emerald-400'
    : displayValue >= 50 ? 'from-amber-500 to-amber-400'
    : 'from-rose-500 to-rose-400'
  const textColor = displayValue >= 75 ? 'text-emerald-400'
    : displayValue >= 50 ? 'text-amber-400'
    : 'text-rose-400'

  return (
    <div className="rounded-xl border border-border/50 bg-card/40 p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {Icon && <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center">
            <Icon className="h-4 w-4" />
          </div>}
          <div>
            <div className="text-sm font-medium">{label}</div>
            {description && <div className="text-[11px] text-muted-foreground">{description}</div>}
          </div>
        </div>
        <div className={`text-2xl font-bold font-mono ${textColor}`}>{value}</div>
      </div>
      <div className="h-2 bg-secondary rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${displayValue}%` }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className={`h-full bg-gradient-to-r ${color}`}
        />
      </div>
    </div>
  )
}
