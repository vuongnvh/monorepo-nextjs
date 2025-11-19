'use client'

import { type ChangeEvent, type RefObject, useState, useEffect } from 'react'
import { Input } from './input'

const inputRegex = RegExp(`^\\d*(?:\\.)?\\d*$`)

type Props = {
  value?: string | number
  inputRef?: RefObject<HTMLInputElement>
  onValueChange?: (e: ChangeEvent<HTMLInputElement>) => void
  onFocus?: () => void
  onBlur?: () => void
  className?: string
  placeholder?: string
  maxLength?: number
  decimal?: number
}

function NumberInput({
  value = '',
  inputRef,
  onValueChange,
  onFocus,
  onBlur,
  className,
  placeholder,
  maxLength = 79, // Increased to allow for very long numbers
  decimal,
}: Props) {
  const [internalValue, setInternalValue] = useState('')

  useEffect(() => {
    setInternalValue(formatValue(value.toString()))
  }, [value, decimal, maxLength])

  function formatValue(val: string): string {
    if (!decimal) return val.slice(0, maxLength)

    const parts: any = val.split('.')
    if (parts.length === 1) return parts[0].slice(0, maxLength)

    const integerPart = parts[0]
    const decimalPart = parts[1].slice(0, decimal)

    return `${integerPart}.${decimalPart}`.slice(0, maxLength)
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    let newValue = e.target.value.replace(/,/g, '.')
    if (newValue === '.') {
      newValue = '0.'
    }

    if (newValue === '' || inputRegex.test(newValue)) {
      const formattedValue = formatValue(newValue)
      setInternalValue(formattedValue)

      if (onValueChange) {
        const newEvent = {
          ...e,
          target: {
            ...e.target,
            value: formattedValue,
          },
        } as ChangeEvent<HTMLInputElement>

        onValueChange(newEvent)
      }
    }
  }

  return (
    <Input
      type="text"
      inputMode="decimal"
      placeholder={placeholder}
      className={className}
      value={internalValue}
      ref={inputRef}
      onChange={onChange}
      autoComplete="off"
      autoCorrect="off"
      minLength={1}
      maxLength={maxLength}
      spellCheck="false"
      onFocus={onFocus}
      onBlur={onBlur}
    />
  )
}

export default NumberInput
