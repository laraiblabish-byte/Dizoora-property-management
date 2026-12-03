import {
  Banknote,
  BarChart3,
  Bell,
  Building,
  Building2,
  CalendarDays,
  ClipboardList,
  Home,
  LayoutDashboard,
  Receipt,
  Settings,
  User,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react'
import { ROLES } from './mockUsers'

/**
 * Role-specific navigation configuration.
 * Each role only receives its own isolated routes and navigation items.
 */
export const NAVIGATION_BY_ROLE = {
  [ROLES.MAIN_COMPANY]: [
    { label: 'Home', path: '/main-company/home', icon: Home, mobilePrimary: true, desktopPrimary: true },
    { label: 'Properties', path: '/main-company/properties', icon: Building2, mobilePrimary: true, desktopPrimary: true },
    { label: 'Owners', path: '/main-company/owners', icon: UserCheck, mobilePrimary: false, desktopPrimary: true },
    { label: 'Tenants', path: '/main-company/tenants', icon: Users, mobilePrimary: false, desktopPrimary: true },
    { label: 'Bills', path: '/main-company/bills', icon: Receipt, mobilePrimary: true, desktopPrimary: true },
    { label: 'Rent', path: '/main-company/rent', icon: Banknote, mobilePrimary: false, desktopPrimary: true },
    { label: 'Maintenance', path: '/main-company/maintenance', icon: Wrench, mobilePrimary: true, desktopPrimary: true, badge: 5 },
    { label: 'Maintenance Companies', path: '/main-company/maintenance-companies', icon: Building, mobilePrimary: false, desktopPrimary: false },
    { label: 'Reports', path: '/main-company/reports', icon: BarChart3, mobilePrimary: false, desktopPrimary: false },
    { label: 'Notifications', path: '/main-company/notifications', icon: Bell, mobilePrimary: false, desktopPrimary: false, badge: 4 },
    { label: 'Settings', path: '/main-company/settings', icon: Settings, mobilePrimary: false, desktopPrimary: false },
    { label: 'Profile', path: '/main-company/profile', icon: User, mobilePrimary: false, desktopPrimary: false },
  ],
  [ROLES.OWNER]: [
    { label: 'Home', path: '/owner/home', icon: Home, mobilePrimary: true },
    { label: 'Properties', path: '/owner/properties', icon: Building2, mobilePrimary: true },
    { label: 'Rent', path: '/owner/rent', icon: Banknote, mobilePrimary: true },
    { label: 'Bills', path: '/owner/bills', icon: Receipt, mobilePrimary: false },
    { label: 'Maintenance', path: '/owner/maintenance', icon: Wrench, mobilePrimary: true },
    { label: 'Notifications', path: '/owner/notifications', icon: Bell, mobilePrimary: false, badge: 3 },
    { label: 'Profile', path: '/owner/profile', icon: User, mobilePrimary: true },
  ],
  [ROLES.COMPANY]: [
    { label: 'Dashboard', path: '/company/dashboard', icon: LayoutDashboard, mobilePrimary: true },
    { label: 'Properties', path: '/company/properties', icon: Building2, mobilePrimary: true },
    { label: 'Owners', path: '/company/owners', icon: UserCheck, mobilePrimary: false },
    { label: 'Tenants', path: '/company/tenants', icon: Users, mobilePrimary: false },
    { label: 'Maintenance', path: '/company/maintenance', icon: Wrench, mobilePrimary: true, badge: 6 },
    { label: 'Bills', path: '/company/bills', icon: Receipt, mobilePrimary: true },
    { label: 'Reports', path: '/company/reports', icon: BarChart3, mobilePrimary: false },
    { label: 'Settings', path: '/company/settings', icon: Settings, mobilePrimary: false },
  ],
  [ROLES.STAFF]: [
    { label: 'Home', path: '/staff/home', icon: Home, mobilePrimary: true },
    { label: 'My Tasks', path: '/staff/tasks', icon: ClipboardList, mobilePrimary: true, badge: 4 },
    { label: 'Schedule', path: '/staff/schedule', icon: CalendarDays, mobilePrimary: true },
    { label: 'Notifications', path: '/staff/notifications', icon: Bell, mobilePrimary: true, badge: 2 },
    { label: 'Profile', path: '/staff/profile', icon: User, mobilePrimary: true },
  ],
}
