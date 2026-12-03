import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from './useAuth'
import { useMainCompany } from './useMainCompany'
import { useRoleWorkspace } from './useRoleWorkspace'
import { useExpenses } from './useExpenses'
import { useToast } from './useToast'
import { ROLES } from '../data/mockUsers'
import { formatPKR } from '../utils/currency'
import { NotificationContext } from './useNotifications'

const NOTIF_STORAGE_KEY = 'dizoora_notifications_center_v1'
const SETTINGS_STORAGE_KEY = 'dizoora_reminder_settings_v1'
const HISTORY_STORAGE_KEY = 'dizoora_reminder_history_v1'

const DEFAULT_SETTINGS = {
  categories: {
    Rent: true,
    Bills: true,
    Maintenance: true,
    Payments: true,
    Overdue: true,
  },
  timing: {
    threeDaysBefore: true,
    onDueDate: true,
    dailyOverdue: true,
  },
}

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore storage errors
  }
  return fallback
}

function parseDueDate(dateStr) {
  if (!dateStr) return null
  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return null
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
}

function getTodayDate() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

function formatDateTime(date = new Date()) {
  return date.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const { showToast } = useToast()
  const mainCompany = useMainCompany()
  const roleWs = useRoleWorkspace()
  const { expenses, units } = useExpenses()

  const [notifications, setNotifications] = useState(() =>
    loadJson(NOTIF_STORAGE_KEY, [])
  )
  const [reminderHistory, setReminderHistory] = useState(() =>
    loadJson(HISTORY_STORAGE_KEY, {})
  )
  const [settings, setSettings] = useState(() =>
    loadJson(SETTINGS_STORAGE_KEY, DEFAULT_SETTINGS)
  )

  const initialScanDone = useRef(false)

  useEffect(() => {
    try {
      localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(notifications))
    } catch {
      // Ignore
    }
  }, [notifications])

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(reminderHistory))
    } catch {
      // Ignore
    }
  }, [reminderHistory])

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // Ignore
    }
  }, [settings])

  const getRoleTargetPath = useCallback((role, category) => {
    if (role === ROLES.MAIN_COMPANY) {
      if (category === 'Maintenance') return '/main-company/maintenance'
      if (category === 'Rent') return '/main-company/rent'
      return '/main-company/bills'
    }
    if (role === ROLES.OWNER) {
      if (category === 'Maintenance') return '/owner/maintenance'
      if (category === 'Rent') return '/owner/rent'
      return '/owner/bills'
    }
    if (role === ROLES.COMPANY) {
      if (category === 'Maintenance') return '/company/maintenance'
      return '/company/bills'
    }
    return '/staff/tasks'
  }, [])

  const runReminderCheck = useCallback(
    (manualTrigger = false) => {
      const today = getTodayDate()
      const todayIso = today.toISOString().slice(0, 10)

      // Collect all trackable due-date obligations across roles
      const obligations = []

      // 1. Main Company Bills
      mainCompany.bills.forEach((b) => {
        obligations.push({
          sourceId: b.id,
          title: b.title,
          amount: b.amount,
          dueDate: b.dueDate,
          isPaid: b.status === 'Paid',
          category: 'Bills',
          roles: [ROLES.MAIN_COMPANY],
        })
      })

      // 2. Main Company Rent (Pending/Overdue tenants)
      mainCompany.tenants.forEach((t) => {
        obligations.push({
          sourceId: t.id,
          title: `Rent — ${t.name} (${t.unit})`,
          amount: t.monthlyRent,
          dueDate: 'Dec 01, 2026',
          isPaid: t.rentStatus === 'Paid',
          category: 'Rent',
          roles: [ROLES.MAIN_COMPANY],
        })
      })

      // 3. Owner Bills & Rent
      roleWs.ownerBills.forEach((b) => {
        obligations.push({
          sourceId: `OWN-${b.id}`,
          title: b.title,
          amount: b.amount,
          dueDate: b.dueDate,
          isPaid: b.status === 'Paid',
          category: 'Bills',
          roles: [ROLES.OWNER],
        })
      })

      roleWs.ownerRent.forEach((r) => {
        obligations.push({
          sourceId: `OWN-${r.id}`,
          title: `Rent — ${r.tenant}`,
          amount: r.amount,
          dueDate: r.date,
          isPaid: r.status === 'Paid',
          category: 'Rent',
          roles: [ROLES.OWNER],
        })
      })

      // 4. Unit-wise Expenses (House Maintenance & Other Expenses)
      expenses.forEach((exp) => {
        const unitName =
          exp.unitId === 'SHARED'
            ? 'Shared Building'
            : units.find((u) => u.id === exp.unitId)?.floorName || exp.unitId
        obligations.push({
          sourceId: exp.id,
          title: `${exp.title} (${unitName})`,
          amount: exp.amount,
          dueDate: exp.date,
          isPaid: exp.status === 'Paid',
          category:
            exp.expenseGroup === 'House Maintenance' ? 'Maintenance' : 'Payments',
          roles: [ROLES.MAIN_COMPANY, ROLES.OWNER, ROLES.COMPANY],
        })
      })

      // 5. Maintenance Company Bills
      roleWs.companyBills.forEach((b) => {
        obligations.push({
          sourceId: `CMP-${b.id}`,
          title: b.title,
          amount: b.amount,
          dueDate: b.dueDate,
          isPaid: b.status === 'Paid',
          category: 'Bills',
          roles: [ROLES.COMPANY],
        })
      })

      // 6. Staff Urgent/Pending Tasks
      roleWs.staffTasks.forEach((t) => {
        obligations.push({
          sourceId: `STF-${t.id}`,
          title: `Task ${t.id}: ${t.title}`,
          amount: null,
          dueDate: todayIso,
          isPaid: t.status === 'Completed',
          category: 'Maintenance',
          roles: [ROLES.STAFF],
        })
      })

      const paidSourceIds = new Set(
        obligations.filter((o) => o.isPaid).map((o) => o.sourceId)
      )

      const newNotifs = []
      const nextHistory = { ...reminderHistory }

      obligations.forEach((ob) => {
        if (ob.isPaid) return

        const due = parseDueDate(ob.dueDate)
        if (!due) return

        const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000)

        let stage = null
        let urgency = null
        let effectiveCategory = ob.category
        let stageLabel = ''

        if (diffDays < 0 && settings.timing.dailyOverdue) {
          stage = `overdue:${todayIso}`
          urgency = 'overdue'
          effectiveCategory = 'Overdue'
          stageLabel = `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) === 1 ? '' : 's'}`
        } else if (diffDays === 0 && settings.timing.onDueDate) {
          stage = `due-today:${todayIso}`
          urgency = 'due-today'
          stageLabel = 'Due today'
        } else if (diffDays > 0 && diffDays <= 3 && settings.timing.threeDaysBefore) {
          stage = `upcoming-3d:${ob.dueDate}`
          urgency = 'upcoming'
          stageLabel = `Due in ${diffDays} day${diffDays === 1 ? '' : 's'}`
        }

        if (!stage) return
        if (!settings.categories[effectiveCategory]) return

        const dedupeKey = `${ob.sourceId}::${stage}`
        if (nextHistory[dedupeKey]) return

        nextHistory[dedupeKey] = new Date().toISOString()

        newNotifs.push({
          id: `NTF-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sourceId: ob.sourceId,
          dedupeKey,
          title: `${stageLabel}: ${ob.title}`,
          detail: ob.amount
            ? `Amount ${formatPKR(ob.amount)} · Due ${ob.dueDate}`
            : `Scheduled for ${ob.dueDate}`,
          category: effectiveCategory,
          urgency,
          roles: ob.roles,
          targetPath: getRoleTargetPath(user?.role || ob.roles[0], effectiveCategory),
          createdAt: formatDateTime(),
          unread: true,
        })
      })

      // Immediately stop/clear active unpaid reminders for items marked as Paid
      setNotifications((prev) => {
        const cleaned = prev.filter(
          (n) => !n.sourceId || !paidSourceIds.has(n.sourceId)
        )
        return [...newNotifs, ...cleaned].slice(0, 60)
      })

      if (newNotifs.length > 0) {
        setReminderHistory(nextHistory)
        if (manualTrigger || (initialScanDone.current && user)) {
          const roleRelevant = newNotifs.filter((n) =>
            user ? n.roles.includes(user.role) : true
          )
          if (roleRelevant.length > 0) {
            showToast(
              `${roleRelevant.length} new payment/task reminder${roleRelevant.length > 1 ? 's' : ''}`,
              'info'
            )
          }
        }
      } else if (manualTrigger) {
        showToast('All due dates checked — no new reminders', 'info')
      }

      initialScanDone.current = true
    },
    [
      mainCompany.bills,
      mainCompany.tenants,
      roleWs.ownerBills,
      roleWs.ownerRent,
      roleWs.companyBills,
      roleWs.staffTasks,
      expenses,
      units,
      settings,
      reminderHistory,
      user,
      getRoleTargetPath,
      showToast,
    ]
  )

  // Run on data/settings change and every 60s while app is open
  useEffect(() => {
    const timer = setTimeout(() => runReminderCheck(false), 150)
    const interval = setInterval(() => runReminderCheck(false), 60000)
    return () => {
      clearTimeout(timer)
      clearInterval(interval)
    }
  }, [runReminderCheck])

  const roleNotifications = useMemo(() => {
    if (!user) return []
    return notifications
      .filter((n) => !n.roles || n.roles.includes(user.role))
      .map((n) => ({
        ...n,
        targetPath: n.targetPath || getRoleTargetPath(user.role, n.category),
      }))
  }, [notifications, user, getRoleTargetPath])

  const unreadCount = useMemo(
    () => roleNotifications.filter((n) => n.unread).length,
    [roleNotifications]
  )

  const persistNotifs = (next) => {
    try {
      localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore
    }
  }

  const markAsRead = (id) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
      persistNotifs(next)
      return next
    })
  }

  const toggleRead = (id) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n))
      persistNotifs(next)
      return next
    })
  }

  const markAllRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) =>
        !user || !n.roles || n.roles.includes(user.role)
          ? { ...n, unread: false }
          : n
      )
      persistNotifs(next)
      return next
    })
    if (mainCompany?.markAllNotificationsRead) {
      mainCompany.markAllNotificationsRead()
    }
    showToast('All notifications marked as read', 'success')
  }

  const deleteNotification = (id) => {
    setNotifications((prev) => {
      const next = prev.filter((n) => n.id !== id)
      persistNotifs(next)
      return next
    })
    showToast('Notification deleted', 'info')
  }

  const addCustomReminder = (title, category = 'Bills') => {
    if (!user) return
    const item = {
      id: `REM-${Date.now()}`,
      title,
      detail: `Custom reminder created by ${user.name}`,
      category,
      urgency: 'upcoming',
      roles: [user.role],
      targetPath: getRoleTargetPath(user.role, category),
      createdAt: formatDateTime(),
      unread: true,
    }
    setNotifications((prev) => [item, ...prev])
    showToast('Reminder added', 'success')
  }

  const updateSettings = (updater) => {
    setSettings((prev) => (typeof updater === 'function' ? updater(prev) : updater))
    showToast('Reminder preferences updated', 'success')
  }

  return (
    <NotificationContext.Provider
      value={{
        notifications: roleNotifications,
        unreadCount,
        settings,
        updateSettings,
        markAsRead,
        toggleRead,
        markAllRead,
        deleteNotification,
        addCustomReminder,
        runReminderCheck,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

