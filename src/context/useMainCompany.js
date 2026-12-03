import { createContext, useContext } from 'react'

export const MainCompanyContext = createContext(null)

export function useMainCompany() {
  const ctx = useContext(MainCompanyContext)
  if (!ctx) {
    throw new Error('useMainCompany must be used within a MainCompanyProvider')
  }
  return ctx
}

