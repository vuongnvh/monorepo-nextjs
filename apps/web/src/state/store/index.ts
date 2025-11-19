import { produce } from 'immer'
import { create } from 'zustand'

type ThemeState = {
  theme: 'light' | 'dark'
}

export const useThemeStore = create<ThemeState>(() => ({
  theme: 'light',
}))

export const toggleTheme = () => {
  useThemeStore.setState(
    produce((state: ThemeState) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light'
    })
  )
}
