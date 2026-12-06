'use client'
import { motion } from 'framer-motion'

export default function ScoreRing({ value = 0, label = 'Score', size = 160, stroke = 12, sublabel, grade: gradeOverride }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(100, value))
  const offset = c - (clamped / 100) * c

  const color = clamped >= 75 ? '#34d399' : clamped >= 50 ? '#f59e0b' : '#f43f5e'
  const grade = gradeOverride || (clamped >= 85 ? 'A' : clamped >= 75 ? 'B' : clamped >= 60 ? 'C' : clamped >= 45 ? 'D' : 'F')

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size/2} cy={size/2} r={r} stroke="hsl(var(--secondary))" strokeWidth={stroke} fill="none" />
          <motion.circle
            cx={size/2} cy={size/2} r={r}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            style={{ filter: `drop-shadow(0 0 10px ${color}80)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-4xl font-bold"
            style={{ color }}
          >
            {clamped}
          </motion.span>
          <span className="text-xs text-muted-foreground">/ 100</span>
          <span className="mt-1 text-[10px] uppercase tracking-widest text-muted-foreground">Grade {grade}</span>
        </div>
      </div>
      <div className="mt-3 text-center">
        <div className="font-semibold">{label}</div>
        {sublabel && <div className="text-xs text-muted-foreground">{sublabel}</div>}
      </div>
    </div>
  )
}
