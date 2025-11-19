import * as React from 'react'
import { useMedia } from 'react-use'

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog'
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from './drawer'
import { cn } from '@jump/utils/cn'
import { type DialogContentProps } from '@radix-ui/react-dialog'
import { type FC } from 'react'

export interface ShadModalProps extends DialogContentProps {
  children: React.ReactNode
  trigger?: React.ReactNode
  header?: React.ReactNode
  footer?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  forceUseDialog?: boolean
  closeOnClickOutside?: boolean
}
const ShadModal: FC<ShadModalProps> = ({
  children,
  trigger,
  header,
  footer,
  open,
  onOpenChange,
  className,
  forceUseDialog,
  closeOnClickOutside = true,
}) => {
  const isDesktop = useMedia('(min-width: 768px)')

  if (isDesktop || forceUseDialog) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent
          onOpenAutoFocus={(e) => e.preventDefault()}
          className={cn(
            'max-h-[95vh] p-4 border-[3px] !max-w-[calc(100%-2rem)] sm:!max-w-[425px] border-primary',
            className
          )}
          style={{
            boxShadow: '11px 11px 0px 0px #111827',
          }}
          onInteractOutside={(e) => {
            if (!closeOnClickOutside) {
              e.preventDefault()
            }
          }}
        >
          {header && (
            <DialogHeader>
              <DialogTitle className="text-left">{header}</DialogTitle>
            </DialogHeader>
          )}
          {children}
          {footer && <DialogFooter>{footer}</DialogFooter>}
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} disablePreventScroll>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent className={cn('max-h-[95vh] rounded-t-3xl px-4 pb-4', className)}>
        {header && (
          <DrawerHeader>
            <DrawerTitle>{header}</DrawerTitle>
          </DrawerHeader>
        )}
        {children}
        {footer && <DrawerFooter>{footer}</DrawerFooter>}
      </DrawerContent>
    </Drawer>
  )
}

export default ShadModal
