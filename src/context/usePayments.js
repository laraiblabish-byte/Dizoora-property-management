import { createContext, useContext } from 'react'

export const PaymentContext = createContext(null)

export function usePayments() {
  const ctx = useContext(PaymentContext)
  if (!ctx) {
    throw new Error('usePayments must be used within a PaymentProvider')
  }
  return ctx
}

