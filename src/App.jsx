import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import { MainCompanyProvider } from './context/MainCompanyContext'
import { RoleWorkspaceProvider } from './context/RoleWorkspaceContext'
import { ExpenseProvider } from './context/ExpenseContext'
import { NotificationProvider } from './context/NotificationContext'
import { PaymentProvider } from './context/PaymentContext'
import { FacilityProvider } from './context/FacilityContext'
import { useAuth } from './context/useAuth'
import { ROLE_HOME_ROUTES, ROLES } from './data/mockUsers'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AppLayout } from './layouts/AppLayout'
import { LoginPage } from './pages/LoginPage'
import { MainCompanyDashboard } from './pages/main-company/MainCompanyDashboard'
import { MainCompanySubPage } from './pages/main-company/MainCompanySubPage'
import { OwnerDashboard } from './pages/owner/OwnerDashboard'
import { CompanyDashboard } from './pages/company/CompanyDashboard'
import { StaffDashboard } from './pages/staff/StaffDashboard'
import { RoleSubPage } from './pages/RoleSubPage'

function RootRedirect() {
  const { isAuthenticated, user } = useAuth()
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }
  return <Navigate to={ROLE_HOME_ROUTES[user.role]} replace />
}

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <MainCompanyProvider>
            <RoleWorkspaceProvider>
              <ExpenseProvider>
                <NotificationProvider>
                  <PaymentProvider>
                    <FacilityProvider>
                      <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Main Company Role Routes */}
            <Route element={<ProtectedRoute allowedRoles={[ROLES.MAIN_COMPANY]} />}>
              <Route element={<AppLayout />}>
                <Route path="/main-company/home" element={<MainCompanyDashboard />} />
                <Route
                  path="/main-company/properties"
                  element={
                    <MainCompanySubPage
                      title="Properties"
                      description="Add and manage properties and link them with their respective owners."
                    />
                  }
                />
                <Route
                  path="/main-company/owners"
                  element={
                    <MainCompanySubPage
                      title="Owners"
                      description="Manage registered property owners and their portfolio assignments."
                    />
                  }
                />
                <Route
                  path="/main-company/tenants"
                  element={
                    <MainCompanySubPage
                      title="Tenants"
                      description="Manage active tenants, unit leases, and occupancy records."
                    />
                  }
                />
                <Route
                  path="/main-company/rent"
                  element={
                    <MainCompanySubPage
                      title="Rent Records"
                      description="Monitor monthly rental collections and tenant payment statuses."
                    />
                  }
                />
                <Route
                  path="/main-company/bills"
                  element={
                    <MainCompanySubPage
                      title="Property Bills"
                      description="Add and manage utility invoices, taxes, and compliance bills."
                    />
                  }
                />
                <Route
                  path="/main-company/maintenance"
                  element={
                    <MainCompanySubPage
                      title="Maintenance"
                      description="Create maintenance requests, assign Maintenance Companies, and approve completed reports."
                    />
                  }
                />
                <Route
                  path="/main-company/maintenance-companies"
                  element={
                    <MainCompanySubPage
                      title="Maintenance Companies"
                      description="View registered Maintenance Companies, service coverage, and SLA ratings."
                    />
                  }
                />
                <Route
                  path="/main-company/reports"
                  element={
                    <MainCompanySubPage
                      title="Reports"
                      description="Monitor expenses, approved maintenance spend, and financial trends."
                    />
                  }
                />
                <Route
                  path="/main-company/notifications"
                  element={
                    <MainCompanySubPage
                      title="Notifications"
                      description="Review completed maintenance reports, unassigned tickets, and billing alerts."
                    />
                  }
                />
                <Route
                  path="/main-company/settings"
                  element={
                    <MainCompanySubPage
                      title="Settings"
                      description="Configure Main Company governance and report approval policies."
                    />
                  }
                />
                <Route
                  path="/main-company/profile"
                  element={
                    <MainCompanySubPage
                      title="Profile"
                      description="Manage your Main Company administrator account and preferences."
                    />
                  }
                />
              </Route>
            </Route>

            {/* Owner Role Routes */}
            <Route element={<ProtectedRoute allowedRoles={[ROLES.OWNER]} />}>
              <Route element={<AppLayout />}>
                <Route path="/owner/home" element={<OwnerDashboard />} />
                <Route
                  path="/owner/properties"
                  element={
                    <RoleSubPage
                      title="Properties"
                      description="Manage your residential and commercial units, occupancy status, lease terms, and property health."
                    />
                  }
                />
                <Route
                  path="/owner/rent"
                  element={
                    <RoleSubPage
                      title="Rent Ledger"
                      description="Track monthly rent collections, upcoming due dates, and tenant payment history."
                    />
                  }
                />
                <Route
                  path="/owner/bills"
                  element={
                    <RoleSubPage
                      title="Bills & Utilities"
                      description="Review pending utility invoices, HOA assessments, and property tax schedules."
                    />
                  }
                />
                <Route
                  path="/owner/maintenance"
                  element={
                    <RoleSubPage
                      title="Maintenance Requests"
                      description="Monitor active work orders, technician assignments, and repair approvals."
                    />
                  }
                />
                <Route
                  path="/owner/notifications"
                  element={
                    <RoleSubPage
                      title="Notifications"
                      description="Stay informed with real-time alerts for rent deposits, maintenance check-ins, and lease renewals."
                    />
                  }
                />
                <Route
                  path="/owner/profile"
                  element={
                    <RoleSubPage
                      title="Owner Profile"
                      description="Manage your contact details, payout preferences, and notification settings."
                    />
                  }
                />
              </Route>
            </Route>

            {/* Maintenance Company Role Routes */}
            <Route element={<ProtectedRoute allowedRoles={[ROLES.COMPANY]} />}>
              <Route element={<AppLayout />}>
                <Route path="/company/dashboard" element={<CompanyDashboard />} />
                <Route
                  path="/company/properties"
                  element={
                    <RoleSubPage
                      title="Managed Properties"
                      description="Oversee all properties under management, service zones, and inspection schedules."
                    />
                  }
                />
                <Route
                  path="/company/owners"
                  element={
                    <RoleSubPage
                      title="Property Owners"
                      description="Manage owner accounts, portfolio contracts, and monthly statement approvals."
                    />
                  }
                />
                <Route
                  path="/company/tenants"
                  element={
                    <RoleSubPage
                      title="Tenants Directory"
                      description="View active tenant leases, unit assignments, and support ticket history."
                    />
                  }
                />
                <Route
                  path="/company/maintenance"
                  element={
                    <RoleSubPage
                      title="Maintenance Dispatch"
                      description="Triage incoming maintenance requests, assign field technicians, and track SLA timers."
                    />
                  }
                />
                <Route
                  path="/company/bills"
                  element={
                    <RoleSubPage
                      title="Bills & Taxes"
                      description="Coordinate vendor invoices, compliance fees, and upcoming property tax installments."
                    />
                  }
                />
                <Route
                  path="/company/reports"
                  element={
                    <RoleSubPage
                      title="Operations Reports"
                      description="Analyze resolution times, trade category volume, and monthly maintenance costs."
                    />
                  }
                />
                <Route
                  path="/company/settings"
                  element={
                    <RoleSubPage
                      title="Company Settings"
                      description="Configure team roles, SLA rules, and future Supabase integration settings."
                    />
                  }
                />
              </Route>
            </Route>

            {/* Maintenance Staff Role Routes */}
            <Route element={<ProtectedRoute allowedRoles={[ROLES.STAFF]} />}>
              <Route element={<AppLayout />}>
                <Route path="/staff/home" element={<StaffDashboard />} />
                <Route
                  path="/staff/tasks"
                  element={
                    <RoleSubPage
                      title="My Tasks"
                      description="View assigned field work orders, update job status, and log completion notes."
                    />
                  }
                />
                <Route
                  path="/staff/schedule"
                  element={
                    <RoleSubPage
                      title="Shift Schedule"
                      description="Check today's time windows, property access instructions, and upcoming site visits."
                    />
                  }
                />
                <Route
                  path="/staff/notifications"
                  element={
                    <RoleSubPage
                      title="Notifications"
                      description="Receive urgent dispatch alerts, schedule updates, and supervisor notes."
                    />
                  }
                />
                <Route
                  path="/staff/profile"
                  element={
                    <RoleSubPage
                      title="Staff Profile"
                      description="Manage your technician profile, trade certifications, and shift availability."
                    />
                  }
                />
              </Route>
            </Route>

            <Route path="*" element={<RootRedirect />} />
          </Routes>
                      </BrowserRouter>
                    </FacilityProvider>
                  </PaymentProvider>
                </NotificationProvider>
              </ExpenseProvider>
            </RoleWorkspaceProvider>
          </MainCompanyProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}

export default App
