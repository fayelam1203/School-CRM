import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { RequireAuth } from './components/auth/RequireAuth'
import { AppShellLayout } from './components/layout/AppShell'
import { AdminProvider } from './context/AdminContext'
import { AuthProvider } from './context/AuthContext'
import { DataProvider } from './context/DataContext'
import { NewProjectProvider } from './context/NewProjectProvider'
import { Admin } from './pages/Admin'
import { BatchProjectUploadPage } from './pages/admin/BatchProjectUploadPage'
import { DropdownSettingsPage } from './pages/admin/DropdownSettingsPage'
import { ImportSchoolsPage } from './pages/admin/ImportSchoolsPage'
import { PartnerAccountsPage } from './pages/admin/PartnerAccountsPage'
import { QefTemplatesPage } from './pages/admin/QefTemplatesPage'
import { QuotationTemplatesPage } from './pages/admin/QuotationTemplatesPage'
import { RolesPermissionsPage } from './pages/admin/RolesPermissionsPage'
import { ServiceItemQuantityImportPage } from './pages/admin/ServiceItemQuantityImportPage'
import { ServiceItemsPage } from './pages/admin/ServiceItemsPage'
import { TermsTemplatesPage } from './pages/admin/TermsTemplatesPage'
import { UsersPage } from './pages/admin/UsersPage'
import { Zero2EventsPage } from './pages/admin/Zero2EventsPage'
import { AwaitingAccessPage } from './pages/AwaitingAccess'
import { CalendarOperation } from './pages/CalendarOperation'
import { CalendarTech } from './pages/CalendarTech'
import { CashflowForecast } from './pages/CashflowForecast'
import { Clients } from './pages/Clients'
import { Dashboard } from './pages/Dashboard'
import { DraftProjects } from './pages/DraftProjects'
import { Invoices } from './pages/Invoices'
import { LoginPage } from './pages/Login'
import { SignUpPage } from './pages/SignUp'
import { OfficialQuotations } from './pages/OfficialQuotations'
import { Pipeline } from './pages/Pipeline'
import { ProjectDetail } from './pages/ProjectDetail'
import { Quotations } from './pages/Quotations'
import { Reports } from './pages/Reports'
import { ExportReport } from './pages/reports/ExportReport'
import { LeadSourceReport } from './pages/reports/LeadSourceReport'
import { MonthlyPipelineReport } from './pages/reports/MonthlyPipelineReport'
import { SalesPicReport } from './pages/reports/SalesPicReport'
import { WeeklyActivityReport } from './pages/reports/WeeklyActivityReport'

export default function App() {
  return (
    <DataProvider>
      <AdminProvider>
        <AuthProvider>
          <NewProjectProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignUpPage />} />
                <Route element={<RequireAuth allowAwaiting />}>
                  <Route path="/awaiting-access" element={<AwaitingAccessPage />} />
                </Route>
                <Route element={<RequireAuth />}>
                  <Route element={<AppShellLayout />}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/pipeline" element={<Pipeline />} />
                    <Route path="/pipeline/:projectId" element={<ProjectDetail />} />
                    <Route path="/draft-projects" element={<DraftProjects />} />
                    <Route path="/quotations" element={<Quotations />} />
                    <Route path="/official-quotations" element={<OfficialQuotations />} />
                    <Route path="/invoices" element={<Invoices />} />
                    <Route path="/cashflow-forecast" element={<CashflowForecast />} />
                    <Route
                      path="/qef-cashflow-forecast"
                      element={<Navigate to="/cashflow-forecast" replace />}
                    />
                    <Route path="/clients" element={<Clients />} />
                    <Route path="/calendar-operation" element={<CalendarOperation />} />
                    <Route path="/calendar-tech" element={<CalendarTech />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/reports/weekly" element={<WeeklyActivityReport />} />
                    <Route path="/reports/monthly" element={<MonthlyPipelineReport />} />
                    <Route path="/reports/pic" element={<SalesPicReport />} />
                    <Route path="/reports/sales" element={<SalesPicReport />} />
                    <Route path="/reports/export" element={<ExportReport />} />
                    <Route path="/reports/lead-source" element={<LeadSourceReport />} />
                    <Route element={<RequireAuth adminOnly />}>
                      <Route path="/admin" element={<Admin />} />
                      <Route path="/admin/users" element={<UsersPage />} />
                      <Route path="/admin/roles" element={<RolesPermissionsPage />} />
                      <Route path="/admin/partner-accounts" element={<PartnerAccountsPage />} />
                      <Route path="/admin/events" element={<Zero2EventsPage />} />
                      <Route path="/admin/dropdowns" element={<DropdownSettingsPage />} />
                      <Route path="/admin/import-schools" element={<ImportSchoolsPage />} />
                      <Route
                        path="/admin/service-item-quantity-import"
                        element={<ServiceItemQuantityImportPage />}
                      />
                      <Route path="/admin/batch-project-upload" element={<BatchProjectUploadPage />} />
                      <Route path="/admin/service-items" element={<ServiceItemsPage />} />
                      <Route path="/admin/terms-templates" element={<TermsTemplatesPage />} />
                      <Route path="/admin/quotation-templates" element={<QuotationTemplatesPage />} />
                      <Route path="/admin/qef-templates" element={<QefTemplatesPage />} />
                    </Route>
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Route>
                </Route>
              </Routes>
            </BrowserRouter>
          </NewProjectProvider>
        </AuthProvider>
      </AdminProvider>
    </DataProvider>
  )
}
