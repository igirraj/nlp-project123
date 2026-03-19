import { useEffect, useMemo, useRef, useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Send, Mic, MicOff, Download, Star, StarOff,
  Edit2, Check, X, RefreshCw, Globe, ChevronDown,
  Pin, Tag, Hash, MessageSquare, Zap
} from 'lucide-react'
import MotionButton from '../common/MotionButton'
import { BRAND_NAME, BRAND_SIGNATURES } from '../../constants/branding'
import { MODEL_META, MODEL_ORDER } from '../../constants/models'
import { chatWithAI } from '../../lib/ai'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// ── Constants ────────────────────────────────────────────────────────────────

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'ja', label: 'Japanese' },
]

const CHAT_TAGS = [
  { id: 'work',     label: 'Work',     color: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
  { id: 'research', label: 'Research', color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  { id: 'personal', label: 'Personal', color: 'bg-pink-500/20 text-pink-300 border-pink-500/30' },
  { id: 'ideas',    label: 'Ideas',    color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
]

const MOCK_RESPONSES = {
  en: (prompt) => `Here is a concise response to: "${prompt}". This reply is in English. Wire this to your backend model API for real answers.`,
  hi: (prompt) => `"${prompt}" के बारे में उत्तर: यह एक हिंदी प्रतिक्रिया है। वास्तविक उत्तर के लिए अपने बैकएंड API से जोड़ें।`,
  es: (prompt) => `Respuesta a: "${prompt}". Esta es una respuesta en español. Conecte esto a su API de modelo backend.`,
  fr: (prompt) => `Réponse à: "${prompt}". Ceci est une réponse en français. Connectez ceci à votre API backend.`,
  de: (prompt) => `Antwort auf: "${prompt}". Dies ist eine Antwort auf Deutsch. Verbinden Sie dies mit Ihrer Backend-API.`,
  ja: (prompt) => `「${prompt}」への回答: これは日本語の回答です。バックエンドAPIに接続してください。`,
}

function countTokens(text) {
  return Math.ceil(text.split(/\s+/).filter(Boolean).length * 1.3)
}

const starterMessages = (model) => [
  {
    id: 'seed-assistant',
    role: 'assistant',
    content: `Welcome to ${BRAND_NAME}. You're using ${MODEL_META[model]?.title ?? 'AI Chatbot'}. Ask me anything!`,
    tokens: 18,
    favorite: false,
    timestamp: Date.now(),
  },
]

// ── Sub-components ────────────────────────────────────────────────────────────

function TokenBadge({ tokens }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[10px] text-ink-200/50">
      <Zap className="h-2.5 w-2.5" />
      {tokens} tokens
    </span>
  )
}

function TagBadge({ tag }) {
  const tagMeta = CHAT_TAGS.find(t => t.id === tag)
  if (!tagMeta) return null
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${tagMeta.color}`}>
      <Hash className="h-2.5 w-2.5" />
      {tagMeta.label}
    </span>
  )
}

function MessageBubble({ message, onFavorite, onEdit, onRegenerate }) {
  const [editing, setEditing] = useState(false)
  const [editDraft, setEditDraft] = useState(message.content)
  const isUser = message.role === 'user'

  const handleSaveEdit = () => {
    onEdit(message.id, editDraft)
    setEditing(false)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className={`group flex flex-col gap-1 ${isUser ? 'items-end' : 'items-start'}`}
    >
      {editing ? (
        <div className="w-full max-w-[85%]">
          <textarea
            className="field w-full resize-none text-sm"
            value={editDraft}
            onChange={e => setEditDraft(e.target.value)}
            rows={3}
            autoFocus
          />
          <div className="mt-1 flex gap-2 justify-end">
            <MotionButton
              className="btn-ghost gap-1 px-2 py-1 text-xs"
              onClick={() => setEditing(false)}
            >
              <X className="h-3 w-3" /> Cancel
            </MotionButton>
            <MotionButton
              className="btn-primary gap-1 px-2 py-1 text-xs"
              onClick={handleSaveEdit}
            >
              <Check className="h-3 w-3" /> Save & Regenerate
            </MotionButton>
          </div>
        </div>
      ) : (
        <div
          className={`max-w-[85%] w-full rounded-2xl px-4 py-3 text-sm leading-relaxed overflow-hidden ${
            isUser
              ? 'bg-accent-600 text-black'
              : 'border border-white/10 bg-black/20 text-ink-100'
          } ${message.pinned ? 'ring-2 ring-accent-500/40' : ''}`}
        >
          {message.pinned && (
            <div className="mb-1 flex items-center gap-1 text-[10px] text-accent-500/80">
              <Pin className="h-2.5 w-2.5" /> Pinned
            </div>
          )}
          {isUser ? (
            <div className="whitespace-pre-wrap">{message.content}</div>
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                ul: ({ children }) => <ul className="mb-2 list-disc pl-5 space-y-1 last:mb-0">{children}</ul>,
                ol: ({ children }) => <ol className="mb-2 list-decimal pl-5 space-y-1 last:mb-0">{children}</ol>,
                li: ({ children }) => <li>{children}</li>,
                h1: ({ children }) => <h1 className="mb-2 mt-4 text-xl font-bold">{children}</h1>,
                h2: ({ children }) => <h2 className="mb-2 mt-4 text-lg font-bold">{children}</h2>,
                h3: ({ children }) => <h3 className="mb-2 mt-3 text-base font-bold">{children}</h3>,
                h4: ({ children }) => <h4 className="mb-2 mt-3 text-sm font-bold">{children}</h4>,
                a: ({ children, href }) => <a href={href} target="_blank" rel="noreferrer" className="text-accent-500 hover:underline">{children}</a>,
                code: ({ node, inline, className, children, ...props }) => {
                  const match = /language-(\w+)/.exec(className || '')
                  return !inline ? (
                    <div className="my-3 overflow-hidden rounded-lg bg-[#04070f] border border-white/10">
                      <div className="flex items-center justify-between bg-white/[0.04] px-3 py-1.5 border-b border-white/10">
                        <span className="text-[10px] text-ink-200/50 uppercase tracking-wider font-semibold">{match ? match[1] : 'code'}</span>
                      </div>
                      <div className="overflow-x-auto p-3">
                        <code className="text-[13px] text-ink-200/90 font-mono tab-size-2" {...props}>
                          {children}
                        </code>
                      </div>
                    </div>
                  ) : (
                    <code className="rounded bg-black/30 px-1 py-0.5 text-[13px] font-mono text-accent-500" {...props}>
                      {children}
                    </code>
                  )
                },
                table: ({ children }) => <div className="overflow-x-auto my-2"><table className="w-full text-left border-collapse text-sm">{children}</table></div>,
                thead: ({ children }) => <thead className="border-b border-white/20 bg-white/5">{children}</thead>,
                th: ({ children }) => <th className="px-3 py-2 font-medium">{children}</th>,
                td: ({ children }) => <td className="px-3 py-2 border-b border-white/10">{children}</td>,
                blockquote: ({ children }) => <blockquote className="border-l-2 border-accent-500/50 pl-3 italic text-ink-200/80 my-2">{children}</blockquote>,
                strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
              }}
            >
              {message.content}
            </ReactMarkdown>
          )}
        </div>
      )}

      {/* Message actions */}
      {!editing && (
        <div className={`flex items-center gap-1.5 opacity-0 transition-opacity group-hover:opacity-100 ${isUser ? 'flex-row-reverse' : ''}`}>
          <TokenBadge tokens={message.tokens ?? countTokens(message.content)} />

          {/* Favorite */}
          <MotionButton
            className="rounded-lg p-1 text-ink-200/40 hover:text-amber-300 transition-colors"
            onClick={() => onFavorite(message.id)}
            title="Favorite"
          >
            {message.favorite
              ? <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
              : <StarOff className="h-3.5 w-3.5" />
            }
          </MotionButton>

          {/* Edit (user messages only) */}
          {isUser && (
            <MotionButton
              className="rounded-lg p-1 text-ink-200/40 hover:text-ink-100 transition-colors"
              onClick={() => { setEditing(true); setEditDraft(message.content) }}
              title="Edit message"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </MotionButton>
          )}

          {/* Regenerate (assistant messages only) */}
          {!isUser && (
            <MotionButton
              className="rounded-lg p-1 text-ink-200/40 hover:text-ink-100 transition-colors"
              onClick={() => onRegenerate(message.id)}
              title="Regenerate"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </MotionButton>
          )}
        </div>
      )}
    </motion.div>
  )
}

// ── Main ChatView ─────────────────────────────────────────────────────────────

function ChatView({ onAddRecent, initialRecent, currentModel, onSwitchModel }) {
  const [messages, setMessages] = useState(() => starterMessages(currentModel))
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [language, setLanguage] = useState('en')
  const [showLangMenu, setShowLangMenu] = useState(false)
  const [showModelMenu, setShowModelMenu] = useState(false)
  const [showTagMenu, setShowTagMenu] = useState(false)
  const [activeTag, setActiveTag] = useState(null)
  const [isListening, setIsListening] = useState(false)
  const [totalTokens, setTotalTokens] = useState(18)
  const textareaRef = useRef(null)
  const listRef = useRef(null)
  const recognitionRef = useRef(null)

  // Auto-resize textarea
  useEffect(() => {
    const input = textareaRef.current
    if (!input) return
    input.style.height = '0px'
    input.style.height = `${Math.min(input.scrollHeight, 180)}px`
  }, [draft])

  // Scroll to bottom
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, sending])

  // Restore session
  useEffect(() => {
    const restored = initialRecent?.sessionData?.messages
    if (Array.isArray(restored) && restored.length) {
      setMessages(restored)
      setLanguage(initialRecent?.sessionData?.language ?? 'en')
      setActiveTag(initialRecent?.sessionData?.tag ?? null)
      setDraft('')
      setSending(false)
      return
    }
    setMessages(starterMessages(currentModel))
    setDraft('')
    setSending(false)
  }, [initialRecent?.id])

  const canSend = useMemo(() => draft.trim().length > 0 && !sending, [draft, sending])

  // ── Voice Input ─────────────────────────────────────────────────────────
  const toggleVoice = useCallback(() => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice input is not supported in this browser. Try Chrome.')
      return
    }
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = language === 'hi' ? 'hi-IN' : language === 'ja' ? 'ja-JP' : 'en-US'
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      setDraft(prev => prev ? `${prev} ${transcript}` : transcript)
    }
    recognition.onend = () => setIsListening(false)
    recognition.onerror = () => setIsListening(false)
    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)
  }, [isListening, language])

  // ── Send message ─────────────────────────────────────────────────────────
  const submitMessage = async (event) => {
    event?.preventDefault()
    const prompt = draft.trim()
    if (!prompt || sending) return

    const userTokens = countTokens(prompt)
    const userMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: prompt,
      tokens: userTokens,
      favorite: false,
      timestamp: Date.now(),
    }

    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setDraft('')
    setSending(true)

    try {
      const historyForAI = updatedMessages
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .map(m => ({ role: m.role, content: m.content }))

      const content = await chatWithAI(historyForAI, language)
      const assistantTokens = countTokens(content)
      const assistantMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content,
        tokens: assistantTokens,
        favorite: false,
        timestamp: Date.now(),
      }

      setMessages(prev => {
        const nextMessages = [...prev, assistantMessage]
        const newTotal = nextMessages.reduce((sum, m) => sum + (m.tokens ?? 0), 0)
        setTotalTokens(newTotal)
        onAddRecent('chat', prompt.slice(0, 42), {
          messages: nextMessages,
          language,
          tag: activeTag,
        })
        return nextMessages
      })
    } catch (err) {
      const errorMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: `⚠️ Error: ${err.message || 'Something went wrong. Please try again.'}`,
        tokens: 10,
        favorite: false,
        timestamp: Date.now(),
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setSending(false)
    }
  }

  // ── Favorite toggle ──────────────────────────────────────────────────────
  const handleFavorite = (id) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, favorite: !m.favorite } : m))
  }

  // ── Edit message ─────────────────────────────────────────────────────────
  const handleEdit = async (id, newContent) => {
    const idx = messages.findIndex(m => m.id === id)
    if (idx === -1) return
    // Keep messages up to and including this one, replace content, regenerate
    const trimmed = messages.slice(0, idx + 1).map(m =>
      m.id === id ? { ...m, content: newContent, tokens: countTokens(newContent) } : m
    )
    setMessages(trimmed)
    setSending(true)

    try {
      const historyForAI = trimmed
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .map(m => ({ role: m.role, content: m.content }))

      const content = await chatWithAI(historyForAI, language)
      const assistantMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content,
        tokens: countTokens(content),
        favorite: false,
        timestamp: Date.now(),
      }
      setMessages(prev => [...prev, assistantMessage])
    } catch (err) {
      setMessages(prev => [...prev, {
        id: `a-${Date.now()}`, role: 'assistant',
        content: `⚠️ Error: ${err.message || 'Failed to regenerate.'}`,
        tokens: 10, favorite: false, timestamp: Date.now(),
      }])
    } finally {
      setSending(false)
    }
  }

  // ── Regenerate ───────────────────────────────────────────────────────────
  const handleRegenerate = async (id) => {
    const idx = messages.findIndex(m => m.id === id)
    if (idx === -1) return
    const prevUser = [...messages].slice(0, idx).reverse().find(m => m.role === 'user')
    if (!prevUser) return
    const trimmed = messages.slice(0, idx)
    setMessages(trimmed)
    setSending(true)

    try {
      const historyForAI = trimmed
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .map(m => ({ role: m.role, content: m.content }))
      // Add the user message back for context
      historyForAI.push({ role: 'user', content: prevUser.content })

      const content = await chatWithAI(historyForAI, language)
      const assistantMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content,
        tokens: countTokens(content),
        favorite: false,
        timestamp: Date.now(),
      }
      setMessages(prev => [...prev, assistantMessage])
    } catch (err) {
      setMessages(prev => [...prev, {
        id: `a-${Date.now()}`, role: 'assistant',
        content: `⚠️ Error: ${err.message || 'Failed to regenerate.'}`,
        tokens: 10, favorite: false, timestamp: Date.now(),
      }])
    } finally {
      setSending(false)
    }
  }

  // ── Export chat ──────────────────────────────────────────────────────────
  const exportChat = () => {
    const text = messages
      .map(m => `[${m.role.toUpperCase()}]: ${m.content}`)
      .join('\n\n')
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lexora-chat-${Date.now()}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const currentLang = LANGUAGES.find(l => l.code === language) ?? LANGUAGES[0]
  const favoriteCount = messages.filter(m => m.favorite).length

  return (
    <div className="surface flex h-[calc(100vh-8.5rem)] flex-col p-3 md:p-4">

      {/* ── Top toolbar ── */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-ink-200/60">{BRAND_NAME}</p>
          <p className="text-xs text-ink-200/65">{BRAND_SIGNATURES.chat}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Token usage */}
          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-black/20 px-3 py-1 text-[10px] text-ink-200/60">
            <Zap className="h-3 w-3 text-accent-500" />
            <span>{totalTokens} tokens used</span>
          </div>

          {/* Favorites count */}
          {favoriteCount > 0 && (
            <div className="flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[10px] text-amber-300">
              <Star className="h-3 w-3 fill-amber-300" />
              {favoriteCount} starred
            </div>
          )}

          {/* Tag selector */}
          <div className="relative">
            <MotionButton
              className="btn-ghost gap-1.5 px-2 py-1 text-xs"
              onClick={() => { setShowTagMenu(p => !p); setShowLangMenu(false); setShowModelMenu(false) }}
            >
              <Tag className="h-3.5 w-3.5" />
              {activeTag ? <TagBadge tag={activeTag} /> : 'Tag'}
              <ChevronDown className="h-3 w-3 opacity-50" />
            </MotionButton>
            <AnimatePresence>
              {showTagMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                  className="absolute right-0 top-full z-50 mt-1 min-w-[130px] rounded-xl border border-white/10 bg-ink-900/95 p-1 shadow-glass backdrop-blur"
                >
                  <button className="w-full rounded-lg px-3 py-1.5 text-left text-xs text-ink-200/60 hover:bg-white/5" onClick={() => { setActiveTag(null); setShowTagMenu(false) }}>None</button>
                  {CHAT_TAGS.map(tag => (
                    <button key={tag.id} className="w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-white/5" onClick={() => { setActiveTag(tag.id); setShowTagMenu(false) }}>
                      <TagBadge tag={tag.id} />
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Language selector */}
          <div className="relative">
            <MotionButton
              className="btn-ghost gap-1.5 px-2 py-1 text-xs"
              onClick={() => { setShowLangMenu(p => !p); setShowTagMenu(false); setShowModelMenu(false) }}
            >
              <Globe className="h-3.5 w-3.5" />
              {currentLang.label}
              <ChevronDown className="h-3 w-3 opacity-50" />
            </MotionButton>
            <AnimatePresence>
              {showLangMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                  className="absolute right-0 top-full z-50 mt-1 min-w-[120px] rounded-xl border border-white/10 bg-ink-900/95 p-1 shadow-glass backdrop-blur"
                >
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      className={`w-full rounded-lg px-3 py-1.5 text-left text-xs transition hover:bg-white/5 ${language === lang.code ? 'text-accent-500 font-medium' : 'text-ink-200/80'}`}
                      onClick={() => { setLanguage(lang.code); setShowLangMenu(false) }}
                    >
                      {lang.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Model switcher mid-chat */}
          <div className="relative">
            <MotionButton
              className="btn-ghost gap-1.5 px-2 py-1 text-xs"
              onClick={() => { setShowModelMenu(p => !p); setShowLangMenu(false); setShowTagMenu(false) }}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Switch Model
              <ChevronDown className="h-3 w-3 opacity-50" />
            </MotionButton>
            <AnimatePresence>
              {showModelMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                  className="absolute right-0 top-full z-50 mt-1 min-w-[160px] rounded-xl border border-white/10 bg-ink-900/95 p-1 shadow-glass backdrop-blur"
                >
                  {MODEL_ORDER.map(model => {
                    const meta = MODEL_META[model]
                    const Icon = meta.icon
                    return (
                      <button
                        key={model}
                        className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition hover:bg-white/5 ${currentModel === model ? 'text-accent-500 font-medium' : 'text-ink-200/80'}`}
                        onClick={() => { onSwitchModel(model); setShowModelMenu(false) }}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {meta.shortTitle}
                        {currentModel === model && <Check className="ml-auto h-3 w-3" />}
                      </button>
                    )
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Export chat */}
          <MotionButton className="btn-ghost gap-1.5 px-2 py-1 text-xs" onClick={exportChat} title="Export chat">
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </MotionButton>
        </div>
      </div>

      {/* Active tag display */}
      {activeTag && (
        <div className="mb-2 flex items-center gap-2">
          <TagBadge tag={activeTag} />
          <span className="text-[10px] text-ink-200/40">— this conversation is tagged</span>
        </div>
      )}

      {/* ── Message list ── */}
      <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-1 py-2">
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onFavorite={handleFavorite}
              onEdit={handleEdit}
              onRegenerate={handleRegenerate}
            />
          ))}
        </AnimatePresence>

        {sending && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-24 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-ink-200/70"
          >
            Thinking...
          </motion.div>
        )}
      </div>

      {/* ── Input area ── */}
      <div className="mt-3 border-t border-white/10 pt-3">
        <div className="flex items-end gap-2">
          {/* Voice input button */}
          <MotionButton
            type="button"
            className={`h-[52px] w-[52px] shrink-0 rounded-xl border p-0 transition ${
              isListening
                ? 'border-red-400/50 bg-red-500/20 text-red-300'
                : 'border-white/10 bg-white/5 text-ink-200/60 hover:bg-white/10 hover:text-ink-100'
            }`}
            onClick={toggleVoice}
            title={isListening ? 'Stop listening' : 'Voice input'}
          >
            {isListening ? <MicOff className="mx-auto h-4 w-4" /> : <Mic className="mx-auto h-4 w-4" />}
          </MotionButton>

          <textarea
            ref={textareaRef}
            className="field max-h-44 min-h-[52px] flex-1 resize-none"
            placeholder={`Type in ${currentLang.label}… or press 🎤`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                submitMessage(e)
              }
            }}
          />

          <MotionButton
            type="button"
            className="btn-primary h-[52px] w-[52px] shrink-0 rounded-xl p-0"
            disabled={!canSend}
            onClick={submitMessage}
          >
            <Send className="mx-auto h-4 w-4" />
          </MotionButton>
        </div>

        {isListening && (
          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="mt-1.5 text-center text-[11px] text-red-300/80"
          >
            🎤 Listening… speak now
          </motion.p>
        )}
      </div>
    </div>
  )
}

export default ChatView
