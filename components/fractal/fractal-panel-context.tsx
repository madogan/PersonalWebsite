'use client'

import { createContext, useContext } from 'react'

const FractalPanelContext = createContext(false)

export function FractalPanelProvider({
  active,
  children,
}: {
  active: boolean
  children: React.ReactNode
}) {
  return (
    <FractalPanelContext.Provider value={active}>
      {children}
    </FractalPanelContext.Provider>
  )
}

export function useFractalPanel(): boolean {
  return useContext(FractalPanelContext)
}