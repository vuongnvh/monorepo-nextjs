import BigNumber from 'bignumber.js'

export const formatLargeNumber = (number: number, decimal = true) => {
  const decimalNumber = (n: number) => {
    if (n > 100) return 1
    if (n > 10) return 2
    return 3
  }

  const format = (n: number) =>
    decimal ? roundDownNumber(n, decimalNumber(n)).toString() : Math.floor(n).toString()

  if (number >= 1000000000) {
    return `${format(number / 1000000000)}B`
  } else if (number >= 1000000) {
    return `${format(number / 1000000)}M`
  } else if (number >= 1000) {
    return `${format(number / 1000)}K`
  } else {
    return format(number)
  }
}

export const roundDownNumber = (num: number, decimals: number): number => {
  const multiplier = Math.pow(10, decimals)
  const roundedNum = Math.floor(num * multiplier) / multiplier
  return roundedNum
}

export const formatNumberWithNumeral = (val: number | string, suffix = 4): string => {
  try {
    const num = new BigNumber(val)
    if (isNaN(num.toNumber())) return '0'

    // Handle very small numbers
    if (num.isLessThanOrEqualTo(1e-7)) {
      return num.toFixed(suffix)
    }

    // Convert to number and truncate to specified decimal places (not round)
    const numValue = num.toNumber()

    // Truncate to suffix decimal places instead of rounding
    const multiplier = Math.pow(10, suffix)
    const truncatedValue = Math.floor(numValue * multiplier) / multiplier

    let formatted = truncatedValue.toFixed(suffix)

    // Remove trailing zeros and decimal point if not needed
    if (formatted.includes('.')) {
      formatted = formatted.replace(/\.?0+$/, '')
    }

    // Add thousand separators if the number is >= 1000
    if (Math.abs(truncatedValue) >= 1000) {
      const parts = formatted.split('.')
      parts[0] = parts[0]?.replace(/\B(?=(\d{3})+(?!\d))/g, ',') ?? '0'
      return parts.join('.')
    }

    return formatted
  } catch {
    return '0'
  }
}
