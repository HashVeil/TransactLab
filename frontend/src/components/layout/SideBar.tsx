
import {
  LayoutDashboard,
  Workflow,
  GitBranch,
  Lock,
  Network,
  RefreshCw,
  FlaskConical,
} from 'lucide-react'

interface SidebarProps {
  isCollapsed: boolean
  activeModule: string
  onModuleChange: (module: string) => void
}

const navigationItems = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Transaction Simulator', icon: Workflow },
  { name: 'Serializability Analyzer', icon: GitBranch },
  { name: 'Concurrency Control Lab', icon: Lock },
  { name: 'Deadlock Simulator', icon: Network },
  { name: 'Recovery Laboratory', icon: RefreshCw },
  { name: 'Advanced Experiments', icon: FlaskConical },
]

function Sidebar({
  isCollapsed,
  activeModule,
  onModuleChange,
}: SidebarProps) {
  return (
    <aside
      className={`h-full border-r border-[var(--border)] bg-[var(--card)] transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      <nav className="p-3 space-y-2">
        {navigationItems.map((item) => {
          const Icon = item.icon
          const isActive = activeModule === item.name

          return (
            <button
              key={item.name}
              onClick={() => onModuleChange(item.name)}
              title={isCollapsed ? item.name : undefined}
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-3 text-sm transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-[var(--foreground)] hover:bg-blue-50 dark:hover:bg-slate-700'
              }`}
            >
              <Icon size={20} className="shrink-0" />

              {!isCollapsed && (
                <span className="truncate">{item.name}</span>
              )}
            </button>
          )
        })}
      </nav>
    </aside>
  )
}

export default Sidebar
