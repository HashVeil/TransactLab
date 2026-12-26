import { useState } from 'react';

import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/SideBar';

import { useTheme } from './hooks/useTheme';

import TransactionEditor from './components/transaction/TransactionEditor';
import ScheduleBuilder from './components/Schedule/ScheduleBuilder';
import ScheduleVisualizer from './components/Schedule/ScheduleVisualizer';

import SerializabilityPanel from './components/Serializability/SerializabilityPanel';

import type { Transaction } from './types/transaction.types';
import type { Schedule } from './types/schedule.types';

function App() {

  // Application state
  const [isCollapsed, setIsCollapsed] = useState(false);

  const [activeModule, setActiveModule] = useState('Overview');

  // Shared transaction and schedule state
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [schedule, setSchedule] = useState<Schedule | null>(null);

  // Theme management
  const { theme, toggleTheme } = useTheme();

  // Toggle sidebar
  const toggleSidebar = () => {
    setIsCollapsed((current) => !current);
  };

  // Store generated schedule
  const handleScheduleCreated = (newSchedule: Schedule) => {
    setSchedule(newSchedule);
  };

  return (
    <div className="h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">

      {/* Navigation bar */}
      <Navbar
        onMenuClick={toggleSidebar}
        theme={theme}
        onThemeToggle={toggleTheme}
      />

      <div className="flex flex-1 overflow-hidden">

        {/* Sidebar */}
        <Sidebar
          isCollapsed={isCollapsed}
          activeModule={activeModule}
          onModuleChange={setActiveModule}
        />

        {/* Main workspace */}
        <main className="flex-1 overflow-y-auto p-6">

          {/* Module 1 — Transaction Simulator */}
          {activeModule === 'Transaction Simulator' ? (

            <div className="space-y-8">

              <TransactionEditor
                transactions={transactions}
                setTransactions={setTransactions}
              />

              <ScheduleBuilder
                transactions={transactions}
                onScheduleCreated={handleScheduleCreated}
              />

              {schedule && (
                <ScheduleVisualizer
                  operations={schedule.operations}
                  transactions={transactions}
                />
              )}

            </div>

          ) : activeModule === 'Serializability Analyzer' ? (

            /* Module 2 — Serializability Analyzer */

            <SerializabilityPanel
              operations={schedule?.operations ?? []}
            />

          ) : (

            /* Remaining module workspaces */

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
  );
}

export default App;