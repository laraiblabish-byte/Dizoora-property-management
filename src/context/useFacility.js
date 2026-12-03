import { createContext, useContext } from 'react'

export const FacilityContext = createContext(null)

export function useFacility() {
  const ctx = useContext(FacilityContext)
  if (!ctx) {
    throw new Error('useFacility must be used within a FacilityProvider')
  }
  return ctx
}

