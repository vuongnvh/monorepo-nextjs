'use client'

import { Button } from './button'
import { useAccount } from 'wagmi'
import { useMedia } from 'react-use'
import { useConnectModal } from '@rainbow-me/rainbowkit'
import React from 'react'

interface ButtonWrapConnectProps extends React.ComponentProps<'button'> {
  children: React.ReactNode
}

const ButtonWrapConnect = ({ children, ...props }: ButtonWrapConnectProps) => {
  const { isConnected } = useAccount()
  const isDesktop = useMedia('(min-width: 768px)')
  const connectModal = useConnectModal()

  if (isConnected) {
    return children
  }

  return (
    <Button
      onClick={() => {
        connectModal?.openConnectModal?.()
      }}
      {...props}
    >
      {isDesktop ? 'Connect Wallet' : 'Connect'}
    </Button>
  )
}

export default ButtonWrapConnect
