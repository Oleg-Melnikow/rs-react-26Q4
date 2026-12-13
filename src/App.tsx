import './App.css';
import { DashboardContent } from './components/DashboardContent';
import { ErrorTrigger } from './components/ErrorTrigger';

export function App() {
  return (
    <main className="app">
      <header className="app-header">
        <h1>Weather Dashboard</h1>
        <ErrorTrigger />
      </header>
      <DashboardContent />
    </main>
  );
}
