import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import MotionButton from '../common/MotionButton'
import { BRAND_NAME, BRAND_SIGNATURES, BRAND_TAGLINE } from '../../constants/branding'
import { MODEL_META, MODEL_TYPES } from '../../constants/models'
import { analyzeSentiment, summarizeText, detectSpam } from '../../lib/ai'

const placeholders = {
  [MODEL_TYPES.SENTIMENT]: 'Paste customer feedback, social comments, or reviews...',
  [MODEL_TYPES.SUMMARY]: 'Paste an article, transcript, or long document...',
  [MODEL_TYPES.SPAM]: 'Paste an email, message, or ad copy to evaluate...',
}

function WorkstationView({ model, onAddRecent, initialRecent }) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState('')

  useEffect(() => {
    const restoredInput = initialRecent?.sessionData?.input
    const restoredResult = initialRecent?.sessionData?.result

    if (typeof restoredInput === 'string' || typeof restoredResult === 'string') {
      setInput(restoredInput ?? '')
      setResult(restoredResult ?? '')
      setLoading(false)
      return
    }

    setInput('')
    setResult('')
    setLoading(false)
  }, [initialRecent?.id, model])

  const handleProcess = async () => {
    const cleaned = input.trim()
    if (!cleaned || loading) {
      return
    }
    setLoading(true)
    setResult('')

    try {
      let nextResult
      if (model === MODEL_TYPES.SENTIMENT) {
        nextResult = await analyzeSentiment(cleaned)
      } else if (model === MODEL_TYPES.SUMMARY) {
        nextResult = await summarizeText(cleaned)
      } else {
        nextResult = await detectSpam(cleaned)
      }

      setResult(nextResult)
      onAddRecent(model, cleaned.slice(0, 44), {
        input: cleaned,
        result: nextResult,
      })
    } catch (err) {
      setResult(`⚠️ Error: ${err.message || 'Something went wrong. Please try again.'}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="surface p-4 md:p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-ink-200/60">
              {BRAND_NAME} Workstation
            </p>
            <h2 className="mt-1 text-xl font-semibold text-ink-100 md:text-2xl">
              {MODEL_META[model].title}
            </h2>
            <p className="mt-1 text-xs text-ink-200/65">{BRAND_TAGLINE}</p>
            <p className="mt-1 text-xs text-ink-200/60">{BRAND_SIGNATURES.workstation}</p>
          </div>
          <MotionButton className="btn-primary" onClick={handleProcess}>
            Process
          </MotionButton>
        </div>

        <textarea
          className="field min-h-[220px] resize-y"
          placeholder={placeholders[model]}
          value={input}
          onChange={(event) => setInput(event.target.value)}
        />
      </div>

      <AnimatePresence mode="wait">
        {(loading || result) && (
          <motion.div
            key={loading ? 'loading' : 'result'}
            className="surface min-h-[130px] p-4 md:p-5"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <h3 className="text-sm uppercase tracking-[0.18em] text-ink-200/60">
              Result
            </h3>
            {loading ? (
              <div className="mt-4 space-y-3">
                <div className="shimmer animate-shimmer h-4 rounded" />
                <div className="shimmer animate-shimmer h-4 rounded" />
                <div className="shimmer animate-shimmer h-4 w-3/4 rounded" />
              </div>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-ink-100">{result}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default WorkstationView
