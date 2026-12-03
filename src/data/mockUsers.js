export const ROLES = {
  MAIN_COMPANY: 'main_company',
  OWNER: 'owner',
  COMPANY: 'company',
  STAFF: 'staff',
}

export const ROLE_LABELS = {
  [ROLES.MAIN_COMPANY]: 'Main Company',
  [ROLES.OWNER]: 'Property Owner',
  [ROLES.COMPANY]: 'Maintenance Company',
  [ROLES.STAFF]: 'Maintenance Staff',
}

export const ROLE_HOME_ROUTES = {
  [ROLES.MAIN_COMPANY]: '/main-company/home',
  [ROLES.OWNER]: '/owner/home',
  [ROLES.COMPANY]: '/company/dashboard',
  [ROLES.STAFF]: '/staff/home',
}

/**
 * Local preview accounts for UI development.
 * Replace with Supabase Auth + user_profiles table lookup in production.
 */
export const DEMO_ACCOUNTS = [
  {
    id: 'usr-main-01',
    name: 'Tariq Javed',
    email: 'maincompany@dizoora.app',
    password: 'Password123!',
    role: ROLES.MAIN_COMPANY,
    title: 'Portfolio General Manager',
    phone: '+92 300 8421900',
    avatarInitials: 'TJ',
    organization: 'Dizoora Main Holdings Pvt. Ltd.',
  },
  {
    id: 'usr-owner-01',
    name: 'Elena Vance',
    email: 'owner@dizoora.app',
    password: 'Password123!',
    role: ROLES.OWNER,
    title: 'Portfolio Owner',
    phone: '+1 (415) 890-3412',
    avatarInitials: 'EV',
    organization: 'Vance Residential Holdings',
  },
  {
    id: 'usr-company-01',
    name: 'Marcus Sterling',
    email: 'company@dizoora.app',
    password: 'Password123!',
    role: ROLES.COMPANY,
    title: 'Operations Director',
    phone: '+1 (415) 742-9081',
    avatarInitials: 'MS',
    organization: 'Apex Facility & Property Care',
  },
  {
    id: 'usr-staff-01',
    name: 'Devon Brooks',
    email: 'staff@dizoora.app',
    password: 'Password123!',
    role: ROLES.STAFF,
    title: 'Senior Field Technician',
    phone: '+1 (415) 619-4420',
    avatarInitials: 'DB',
    organization: 'Apex Facility & Property Care',
  },
]
