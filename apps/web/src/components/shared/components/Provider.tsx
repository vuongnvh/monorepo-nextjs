'use client'

import { QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider } from 'next-themes'
import { DEFAULT_THEME } from '@/constants'
import { WagmiProvider } from 'wagmi'
import { wagmiConfig } from '@jump/configs'
import { RainbowKitProvider } from '@rainbow-me/rainbowkit'
import { queryClient } from '@/state/query'
import '@rainbow-me/rainbowkit/styles.css'

const Provider = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider attribute="class" defaultTheme={DEFAULT_THEME} forcedTheme={DEFAULT_THEME}>
      <WagmiProvider config={wagmiConfig}>
        <QueryClientProvider client={queryClient}>
          <RainbowKitProvider>{children}</RainbowKitProvider>
        </QueryClientProvider>
      </WagmiProvider>
    </ThemeProvider>
  )
}

export default Provider
