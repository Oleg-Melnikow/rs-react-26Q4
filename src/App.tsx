import { useState } from 'react';
import './App.css';
import { DashboardContent } from './components/DashboardContent';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorTrigger } from './components/ErrorTrigger';

export function App() {
  const [resetCount, setResetCount] = useState(0);

  return (
    <main className="app">
      <ErrorBoundary key={resetCount} onReset={() => setResetCount((count) => count + 1)}>
        <header className="app-header">
          <h1>Weather Dashboard</h1>
          <ErrorTrigger />
        </header>
        <DashboardContent />
      </ErrorBoundary>
    </main>
  );
}
