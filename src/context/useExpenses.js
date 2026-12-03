import { createContext, useContext } from 'react'

export const ExpenseContext = createContext(null)

export function useExpenses() {
  const ctx = useContext(ExpenseContext)
  if (!ctx) {
    throw new Error('useExpenses must be used within an ExpenseProvider')
  }
  return ctx
}

