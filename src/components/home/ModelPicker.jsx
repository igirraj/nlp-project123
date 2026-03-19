import { motion } from 'framer-motion'
import MotionButton from '../common/MotionButton'
import {
  BRAND_NAME,
  BRAND_SIGNATURES,
  BRAND_TAGLINE,
} from '../../constants/branding'
import { MODEL_META, MODEL_ORDER } from '../../constants/models'

function ModelPicker({ onPickModel }) {
  return (
    <div className="flex h-full min-h-[70vh] items-center justify-center">
      <div className="w-full max-w-4xl space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center"
        >
          <p className="text-xs uppercase tracking-[0.2em] text-ink-200/60">
            {BRAND_NAME}
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-ink-100 md:text-4xl">
            What do you want to run today?
          </h2>
          <p className="mt-2 text-sm text-ink-200/75">{BRAND_TAGLINE}</p>
          <p className="mt-1 text-xs text-ink-200/60">{BRAND_SIGNATURES.picker}</p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: {
              transition: { staggerChildren: 0.08, delayChildren: 0.1 },
            },
          }}
        >
          {MODEL_ORDER.map((model) => {
            const meta = MODEL_META[model]
            const Icon = meta.icon
            return (
              <motion.div
                key={model}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  show: { opacity: 1, y: 0 },
                }}
              >
                <MotionButton
                  className="surface group w-full p-5 text-left transition hover:bg-white/10"
                  whileHover={{ scale: 1.02 }}
                  onClick={() => onPickModel(model)}
                >
                  {/* Header row */}
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="inline-flex rounded-xl border border-white/15 bg-black/30 p-3">
                      <Icon className="h-5 w-5 text-accent-500" />
                    </div>
                    {meta.badge && (
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${meta.badgeColor}`}>
                        {meta.badge}
                      </span>
                    )}
                  </div>

                  {/* Title & description */}
                  <h3 className="text-xl font-semibold text-ink-100">{meta.title}</h3>
                  <p className="mt-1 text-sm text-ink-200/80">{meta.description}</p>

                  {/* Bullet points */}
                  {meta.points && (
                    <ul className="mt-4 space-y-2 border-t border-white/10 pt-4">
                      {meta.points.map((point) => (
                        <li key={point} className="flex items-start gap-2.5 text-xs text-ink-200/65">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500/70" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* CTA hint */}
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-accent-500 opacity-0 transition-opacity group-hover:opacity-100">
                    <span>Launch {meta.shortTitle}</span>
                    <span>→</span>
                  </div>
                </MotionButton>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </div>
  )
}

export default ModelPicker
