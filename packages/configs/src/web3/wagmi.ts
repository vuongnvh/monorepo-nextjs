import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { Config } from 'wagmi'
import { networks } from './chains'

const projectId = process.env.NEXT_PUBLIC_PROJECT_ID

if (!projectId) {
  throw new Error('Project ID is not defined')
}

//Set up the Wagmi Adapter (Config)
export const wagmiConfig: Config = getDefaultConfig({
  appName: 'Jump DEX',
  projectId: projectId as string,
  chains: networks as any,
})
