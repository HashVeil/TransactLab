
import { Menu, Sun, Moon } from 'lucide-react'

interface NavbarProps {
  onMenuClick: () => void
  theme: 'light' | 'dark'
  onThemeToggle: () => void
}

function Navbar({ onMenuClick, theme, onThemeToggle }: NavbarProps) {
  return (
    <header className="h-16 border-b border-[var(--border)] bg-[var(--card)] flex items-center justify-between px-6">
      
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>

        <h1 className="text-xl font-bold text-[var(--foreground)]">
          TransactLab
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <span className="text-sm text-[var(--muted)]">
          DBMS Workbench
        </span>

        <button
          onClick={onThemeToggle}
          className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700"
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
      </div>

    </header>
  )
}

export default Navbar
