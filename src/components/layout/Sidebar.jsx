import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, LogOut, Moon, Plus, Sun, X } from 'lucide-react'
import MotionButton from '../common/MotionButton'
import {
  BRAND_NAME,
  BRAND_SIGNATURES,
  BRAND_TAGLINE,
} from '../../constants/branding'
import { MODEL_META, MODEL_ORDER } from '../../constants/models'

function SidebarContent({
  collapsed,
  email,
  activeModel,
  onSelectModel,
  onNewChat,
  onLogout,
  onCloseMobile,
  darkMode,
  onToggleTheme,
}) {
  return (
    <div className="flex h-full flex-col gap-5 p-4">
      {/* Brand */}
      {!collapsed && (
        <div className="space-y-1 pb-1">
          <p className="text-sm font-semibold text-ink-100">{BRAND_NAME}</p>
          <p className="text-xs text-ink-200/65">{BRAND_TAGLINE}</p>
        </div>
      )}

      {/* New Chat button */}
      <MotionButton
        className="btn-primary w-full gap-2"
        onClick={() => {
          onNewChat()
          onCloseMobile?.()
        }}
      >
        <Plus className="h-4 w-4" />
        {!collapsed && 'New Session'}
      </MotionButton>

      {/* Select a Model section */}
      <div className="flex-1 overflow-y-auto">
        {!collapsed && (
          <p className="mb-3 text-xs uppercase tracking-[0.22em] text-ink-200/50">
            Select a Model
          </p>
        )}
        <div className="space-y-2">
          {MODEL_ORDER.map((model) => {
            const meta = MODEL_META[model]
            const Icon = meta.icon
            const isActive = activeModel === model
            return (
              <MotionButton
                key={model}
                className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
                  isActive
                    ? 'border-accent-500/50 bg-accent-500/10 text-ink-100'
                    : 'border-white/10 bg-white/5 text-ink-200/80 hover:bg-white/10'
                }`}
                onClick={() => {
                  onSelectModel(model)
                  onCloseMobile?.()
                }}
              >
                <div className="flex items-center gap-2.5">
                  <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                    isActive ? 'border-accent-500/40 bg-accent-500/15' : 'border-white/10 bg-black/20'
                  }`}>
                    <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-accent-500' : 'text-ink-200/60'}`} />
                  </span>
                  {!collapsed && (
                    <div className="min-w-0">
                      <p className={`truncate text-xs font-medium ${isActive ? 'text-ink-100' : 'text-ink-200/80'}`}>
                        {meta.shortTitle}
                      </p>
                      {!isActive && (
                        <p className="truncate text-[10px] text-ink-200/40">{meta.description.slice(0, 32)}…</p>
                      )}
                    </div>
                  )}
                  {isActive && !collapsed && (
                    <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-accent-500" />
                  )}
                </div>
              </MotionButton>
            )
          })}
        </div>
      </div>

      {/* Bottom: theme + user */}
      <div className="mt-auto space-y-3 rounded-2xl border border-white/10 bg-black/20 p-3">
        {/* Dark/Light toggle */}
        <MotionButton
          className="btn-ghost w-full gap-2"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
        >
          {darkMode ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-indigo-400" />}
          {!collapsed && (
            <span className="text-xs">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          )}
        </MotionButton>

        {!collapsed && (
          <div className="border-t border-white/10 pt-3">
            <p className="mb-1 text-[11px] text-ink-200/50">{BRAND_SIGNATURES.sidebar}</p>
            <p className="text-[10px] text-ink-200/50">Signed in as</p>
            <p className="truncate text-xs text-ink-100">{email}</p>
          </div>
        )}

        <MotionButton className="btn-ghost w-full gap-2" onClick={onLogout}>
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="text-xs">Logout</span>}
        </MotionButton>
      </div>
    </div>
  )
}

function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  email,
  activeModel,
  onSelectModel,
  onNewChat,
  onLogout,
  darkMode,
  onToggleTheme,
}) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`relative hidden h-screen border-r border-white/10 md:block ${
          collapsed ? 'w-20' : 'w-72'
        } transition-all duration-300`}
      >
        <div className="glass-panel h-full">
          <MotionButton
            className="absolute -right-3 top-6 z-10 rounded-full border border-white/15 bg-ink-900/90 p-1.5 text-ink-100"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </MotionButton>

          <SidebarContent
            collapsed={collapsed}
            email={email}
            activeModel={activeModel}
            onSelectModel={onSelectModel}
            onNewChat={onNewChat}
            onLogout={onLogout}
            darkMode={darkMode}
            onToggleTheme={onToggleTheme}
          />
        </div>
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              className="fixed left-0 top-0 z-50 h-screen w-72 max-w-[86vw] border-r border-white/10 md:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            >
              <div className="glass-panel h-full">
                <div className="flex items-center justify-end p-3">
                  <MotionButton
                    className="rounded-lg border border-white/15 bg-white/5 p-2 text-ink-100"
                    onClick={() => setMobileOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </MotionButton>
                </div>
                <SidebarContent
                  collapsed={false}
                  email={email}
                  activeModel={activeModel}
                  onSelectModel={onSelectModel}
                  onNewChat={onNewChat}
                  onLogout={onLogout}
                  onCloseMobile={() => setMobileOpen(false)}
                  darkMode={darkMode}
                  onToggleTheme={onToggleTheme}
                />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default Sidebar
