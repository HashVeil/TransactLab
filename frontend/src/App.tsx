
import { useState } from 'react'
import Navbar from './components/layout/Navbar'
import Sidebar from './components/layout/SideBar'
import { useTheme } from './hooks/useTheme'
import TransactionEditor from './components/transaction/TransactionEditor'
function App() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [activeModule, setActiveModule] = useState('Overview')

  const { theme, toggleTheme } = useTheme()

  const toggleSidebar = () => {
    setIsCollapsed((current) => !current)
  }

  return (
    <div className="h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">

      <Navbar
        onMenuClick={toggleSidebar}
        theme={theme}
        onThemeToggle={toggleTheme}
      />

      <div className="flex flex-1 overflow-hidden">

        <Sidebar
          isCollapsed={isCollapsed}
          activeModule={activeModule}
          onModuleChange={setActiveModule}
        />

        <main className="flex-1 overflow-y-auto p-6">
          {activeModule === 'Transaction Simulator' ? (
            <TransactionEditor />
          ) : (
            <>
              <h2 className="text-2xl font-bold mb-2">
                {activeModule}
              </h2>

              <p className="text-[var(--muted)]">
                Welcome to the {activeModule} workspace.
              </p>
            </>
          )}
        </main>

      </div>
    </div>
  )
}

export default App
