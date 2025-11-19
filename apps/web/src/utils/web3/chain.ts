import { supportedChainIds } from '@/config/index'

export const isChainSupported = (chainId: number) => {
  return supportedChainIds.includes(chainId)
}
