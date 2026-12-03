import { createContext, useContext } from 'react'

export const RoleWorkspaceContext = createContext(null)

export function useRoleWorkspace() {
  const ctx = useContext(RoleWorkspaceContext)
  if (!ctx) {
    throw new Error('useRoleWorkspace must be used within a RoleWorkspaceProvider')
  }
  return ctx
}

