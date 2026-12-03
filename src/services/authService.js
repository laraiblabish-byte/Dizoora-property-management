import { DEMO_ACCOUNTS, ROLES } from '../data/mockUsers'
import { initialMainCompanyData } from '../data/mainCompanyData'
import { SUPABASE_CONFIG } from './supabaseConfig'

const STORAGE_KEY = 'dizoora_preview_session'
const MC_STORAGE_KEY = 'dizoora_main_company_v1'

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'OW'
  )
}

function getRegisteredOwners() {
  try {
    const raw = localStorage.getItem(MC_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed?.owners)) return parsed.owners
    }
  } catch {
    // Ignore storage errors
  }
  return initialMainCompanyData.owners
}

/**
 * Auth service abstraction designed to swap cleanly to Supabase Auth
 * (`supabase.auth.signInWithPassword`, `signOut`, `getSession`) later.
 *
 * NOTE: Current implementation is a local UI preview only and does NOT
 * perform real cryptographic authentication.
 */
export const authService = {
  isPreviewMode: !SUPABASE_CONFIG.isConfigured,

  async signIn({ email, password, rememberMe = false }) {
    const normalizedEmail = email.trim().toLowerCase()

    // 1. Check registered Property Owners first (supports multiple & newly created owners)
    const owners = getRegisteredOwners()
    const matchedOwner = owners.find(
      (o) => o.email && o.email.toLowerCase() === normalizedEmail
    )
    if (matchedOwner) {
      const expectedPassword = matchedOwner.password || 'Password123!'
      if (expectedPassword !== password) {
        throw new Error('Invalid email or password.')
      }
      if ((matchedOwner.status || '').toLowerCase() === 'inactive') {
        throw new Error('This owner account is inactive. Contact Main Company.')
      }
      const sessionUser = {
        id: matchedOwner.id,
        ownerId: matchedOwner.id,
        name: matchedOwner.name,
        email: matchedOwner.email,
        role: ROLES.OWNER,
        title: 'Property Owner',
        phone: matchedOwner.phone || '',
        avatarInitials: getInitials(matchedOwner.name),
        organization: matchedOwner.organization || `${matchedOwner.name} Holdings`,
      }
      const storage = rememberMe ? localStorage : sessionStorage
      storage.setItem(STORAGE_KEY, JSON.stringify(sessionUser))
      return sessionUser
    }

    // 2. Fall back to standard role accounts
    const account = DEMO_ACCOUNTS.find(
      (user) =>
        user.email.toLowerCase() === normalizedEmail && user.password === password
    )

    if (!account) {
      throw new Error('Invalid email or password.')
    }

    const sessionUser = {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      title: account.title,
      phone: account.phone,
      avatarInitials: account.avatarInitials,
      organization: account.organization,
    }

    const storage = rememberMe ? localStorage : sessionStorage
    storage.setItem(STORAGE_KEY, JSON.stringify(sessionUser))

    return sessionUser
  },

  async signOut() {
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
  },

  getStoredSession() {
    const raw =
      localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch {
      return null
    }
  },
}

