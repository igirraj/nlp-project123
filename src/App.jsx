import { useMemo, useState, useEffect } from 'react'
import AuthScreen from './components/auth/AuthScreen'
import ChatView from './components/chat/ChatView'
import ModelPicker from './components/home/ModelPicker'
import AppShell from './components/layout/AppShell'
import WorkstationView from './components/tools/WorkstationView'
import { MODEL_TYPES, TOOL_MODELS } from './constants/models'
import { useLocalStorageState } from './hooks/useLocalStorageState'
import { supabase } from './lib/supabase'

function App() {
  const [auth, setAuth] = useState({
    isAuthenticated: false,
    email: '',
    loading: true
  })
  const [recents, setRecents] = useLocalStorageState('nlp-suite-recents', [])
  const [darkMode, setDarkMode] = useLocalStorageState('nlp-theme-dark', true)
  const [activeModel, setActiveModel] = useState(null)
  const [selectedRecentId, setSelectedRecentId] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setAuth({
        isAuthenticated: !!session,
        email: session?.user?.email || '',
        loading: false
      })
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuth({
        isAuthenticated: !!session,
        email: session?.user?.email || '',
        loading: false
      })
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleLogin = (email) => {
    // Rely on onAuthStateChange instead
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setActiveModel(null)
    setSelectedRecentId(null)
  }

  const handleNewChat = () => {
    setActiveModel(null)
    setSelectedRecentId(null)
  }

  const handleAddRecent = (model, title, sessionData = null) => {
    const trimmedTitle = title.trim()
    if (!trimmedTitle) return

    const next = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      model,
      title: trimmedTitle,
      timestamp: Date.now(),
      sessionData,
    }

    setRecents((prev) => [next, ...prev].slice(0, 40))
    setSelectedRecentId(next.id)
  }

  const handleSelectModel = (model) => {
    setActiveModel(model)
    setSelectedRecentId(null)
  }

  const handleSelectRecent = (recent) => {
    setActiveModel(recent.model)
    setSelectedRecentId(recent.id)
  }

  // Model switcher mid-chat: switch model without clearing messages
  const handleSwitchModel = (model) => {
    setActiveModel(model)
  }

  const sortedRecents = useMemo(
    () => [...recents].sort((a, b) => b.timestamp - a.timestamp),
    [recents],
  )
  const activeRecent = useMemo(
    () => sortedRecents.find((item) => item.id === selectedRecentId) ?? null,
    [sortedRecents, selectedRecentId],
  )

  if (auth.loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  if (!auth?.isAuthenticated) {
    return <AuthScreen onAuthenticated={handleLogin} />
  }

  return (
    <AppShell
      email={auth.email}
      activeModel={activeModel}
      onSelectModel={handleSelectModel}
      onSelectRecent={handleSelectRecent}
      onNewChat={handleNewChat}
      onLogout={handleLogout}
      darkMode={darkMode}
      onToggleTheme={() => setDarkMode((d) => !d)}
    >
      {!activeModel && <ModelPicker onPickModel={handleSelectModel} />}

      {activeModel === MODEL_TYPES.CHAT && (
        <ChatView
          onAddRecent={handleAddRecent}
          initialRecent={
            activeRecent?.model === MODEL_TYPES.CHAT ? activeRecent : null
          }
          currentModel={activeModel}
          onSwitchModel={handleSwitchModel}
        />
      )}

      {TOOL_MODELS.includes(activeModel) && (
        <WorkstationView
          model={activeModel}
          onAddRecent={handleAddRecent}
          initialRecent={activeRecent?.model === activeModel ? activeRecent : null}
        />
      )}
    </AppShell>
  )
}

export default App
