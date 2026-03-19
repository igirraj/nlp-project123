import { useState } from 'react'
import { Menu, Moon, Sun } from 'lucide-react'
import MotionButton from '../common/MotionButton'
import Sidebar from './Sidebar'
import { MODEL_META } from '../../constants/models'
import { BRAND_NAME, BRAND_TAGLINE } from '../../constants/branding'

function AppShell({
  email,
  activeModel,
  onSelectModel,
  onNewChat,
  onLogout,
  darkMode,
  onToggleTheme,
  children,
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className={`flex h-screen overflow-hidden ${darkMode ? 'dark' : 'light-mode'}`}>
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        email={email}
        activeModel={activeModel}
        onSelectModel={onSelectModel}
        onNewChat={onNewChat}
        onLogout={onLogout}
        darkMode={darkMode}
        onToggleTheme={onToggleTheme}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-ink-950/70 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-3">
              <MotionButton
                className="rounded-lg border border-white/15 bg-white/5 p-2 text-ink-100 md:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="Open sidebar"
              >
                <Menu className="h-4 w-4" />
              </MotionButton>
              {activeModel && (
                <MotionButton
                  className="btn-ghost hidden md:inline-flex"
                  onClick={onNewChat}
                >
                  ← Back
                </MotionButton>
              )}
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-ink-200/60">
                  {BRAND_NAME}
                </p>
                <h1 className="text-base font-semibold text-ink-100 md:text-lg">
                  {activeModel ? MODEL_META[activeModel].title : 'Model Picker'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <p className="hidden text-xs text-ink-200/65 lg:block">{BRAND_TAGLINE}</p>
              {/* Dark/Light mode toggle in header (visible on mobile) */}
              <MotionButton
                className="btn-ghost gap-2 md:hidden"
                onClick={onToggleTheme}
                aria-label="Toggle theme"
              >
                {darkMode
                  ? <Sun className="h-4 w-4 text-amber-300" />
                  : <Moon className="h-4 w-4 text-indigo-400" />
                }
              </MotionButton>
            </div>
          </div>
        </header>

        <main className="relative min-h-0 flex-1 overflow-hidden p-4 md:p-6">
          <div className="mx-auto h-full w-full max-w-6xl">{children}</div>
        </main>

        <div className="pointer-events-none px-4 pb-4 md:px-6 md:pb-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-ink-200/45">
            {BRAND_NAME} / {BRAND_TAGLINE}
          </p>
        </div>
      </div>
    </div>
  )
}

export default AppShell
