import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DataProvider } from './context/DataContext'
import { Admin } from './pages/Admin'
import { CalendarOperation } from './pages/CalendarOperation'
import { CalendarTech } from './pages/CalendarTech'
import { CashflowForecast } from './pages/CashflowForecast'
import { Clients } from './pages/Clients'
import { Dashboard } from './pages/Dashboard'
import { DraftProjects } from './pages/DraftProjects'
import { Invoices } from './pages/Invoices'
import { OfficialQuotations } from './pages/OfficialQuotations'
import { Pipeline } from './pages/Pipeline'
import { ProjectDetail } from './pages/ProjectDetail'
import { QefCashflowForecast } from './pages/QefCashflowForecast'
import { Quotations } from './pages/Quotations'
import { Reports } from './pages/Reports'

export default function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/pipeline/:projectId" element={<ProjectDetail />} />
          <Route path="/draft-projects" element={<DraftProjects />} />
          <Route path="/quotations" element={<Quotations />} />
          <Route path="/official-quotations" element={<OfficialQuotations />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/cashflow-forecast" element={<CashflowForecast />} />
          <Route path="/qef-cashflow-forecast" element={<QefCashflowForecast />} />
          <Route path="/clients" element={<Clients />} />
          <Route path="/calendar-operation" element={<CalendarOperation />} />
          <Route path="/calendar-tech" element={<CalendarTech />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </DataProvider>
  )
}
