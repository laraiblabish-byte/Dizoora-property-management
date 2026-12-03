import { useEffect, useMemo, useState } from 'react'
import {
  EXPENSE_PROPERTIES,
  INITIAL_PROPERTY_UNITS,
  INITIAL_UNIT_EXPENSES,
} from '../data/expenseData'
import { useAuth } from './useAuth'
import { useMainCompany } from './useMainCompany'
import { getAssignedPropertyIdsForUser } from '../utils/roleScope'
import { ExpenseContext } from './useExpenses'

const EXP_STORAGE_KEY = 'dizoora_unit_expenses_v1'

function loadStoredExpenses() {
  try {
    const raw = localStorage.getItem(EXP_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore storage errors
  }
  return null
}

export function ExpenseProvider({ children }) {
  const cached = loadStoredExpenses()
  const { user } = useAuth()
  const mainCompany = useMainCompany()

  const [units, setUnits] = useState(cached?.units || INITIAL_PROPERTY_UNITS)
  const [expenses, setExpenses] = useState(
    cached?.expenses || INITIAL_UNIT_EXPENSES
  )

  useEffect(() => {
    try {
      localStorage.setItem(EXP_STORAGE_KEY, JSON.stringify({ units, expenses }))
    } catch {
      // Ignore storage errors
    }
  }, [units, expenses])

  const addUnit = (unitInput) => {
    const newUnit = {
      id: `UNT-${Date.now().toString().slice(-5)}`,
      ...unitInput,
      monthlyRent: Number(unitInput.monthlyRent || 0),
    }
    setUnits((prev) => {
      const next = [newUnit, ...prev]
      try {
        localStorage.setItem(EXP_STORAGE_KEY, JSON.stringify({ units: next, expenses }))
      } catch {
        // Ignore
      }
      return next
    })
    return newUnit
  }

  const updateUnit = (id, updates) => {
    setUnits((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, ...updates, monthlyRent: Number(updates.monthlyRent ?? u.monthlyRent) }
          : u
      )
    )
  }

  const deleteUnit = (id) => {
    setUnits((prev) => prev.filter((u) => u.id !== id))
  }

  const addExpense = (expInput) => {
    const newExp = {
      id: `EXP-${Date.now().toString().slice(-5)}`,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      ...expInput,
      amount: Number(expInput.amount),
    }
    setExpenses((prev) => {
      const next = [newExp, ...prev]
      try {
        localStorage.setItem(EXP_STORAGE_KEY, JSON.stringify({ units, expenses: next }))
      } catch {
        // Ignore
      }
      return next
    })
    return newExp
  }

  const updateExpense = (id, updates) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? { ...e, ...updates, amount: Number(updates.amount ?? e.amount) }
          : e
      )
    )
  }

  const toggleExpenseStatus = (id) => {
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === id
          ? { ...e, status: e.status === 'Paid' ? 'Unpaid' : 'Paid' }
          : e
      )
    )
  }

  const deleteExpense = (id) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id))
  }

  const allProperties = useMemo(
    () =>
      mainCompany?.properties?.length ? mainCompany.properties : EXPENSE_PROPERTIES,
    [mainCompany?.properties]
  )

  const assignedPropertyIds = useMemo(
    () => getAssignedPropertyIdsForUser(user, mainCompany),
    [user, mainCompany]
  )

  const expenseProperties = useMemo(
    () =>
      assignedPropertyIds
        ? allProperties.filter((p) => assignedPropertyIds.has(p.id))
        : allProperties,
    [allProperties, assignedPropertyIds]
  )

  const scopedUnits = useMemo(
    () =>
      assignedPropertyIds
        ? units.filter((u) => assignedPropertyIds.has(u.propertyId))
        : units,
    [units, assignedPropertyIds]
  )

  const scopedExpenses = useMemo(
    () =>
      assignedPropertyIds
        ? expenses.filter((e) => assignedPropertyIds.has(e.propertyId))
        : expenses,
    [expenses, assignedPropertyIds]
  )

  return (
    <ExpenseContext.Provider
      value={{
        expenseProperties,
        allProperties,
        assignedPropertyIds,
        units: scopedUnits,
        expenses: scopedExpenses,
        addUnit,
        updateUnit,
        deleteUnit,
        addExpense,
        updateExpense,
        toggleExpenseStatus,
        deleteExpense,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  )
}

