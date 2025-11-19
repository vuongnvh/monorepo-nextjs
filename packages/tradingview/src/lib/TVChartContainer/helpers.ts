import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import axios from 'axios'
import { io, Socket } from 'socket.io-client'
import { Bar, PeriodParams, ResolutionString } from '../../charting_library'
import { pairsControllers } from '../services/pairs.service'

dayjs.extend(utc)

const intervals = {
  1: '1m',
  3: '3m',
  5: '5m',
  15: '15m',
  30: '30m',
  60: '1h',
  120: '2h',
  240: '4h',
  360: '6h',
  480: '8h',
  720: '12h',
  // D: '1d',
  '1D': '1d',
  '3D': '3d',
  // W: '1w',
  '1W': '1w',
  // M: '1M',
  '1M': '1M',
}
export const getExchangeServerTime = (): number => {
  return dayjs.utc().unix() * 1000
}

export const getSymbols = async () => {
  return pairsControllers.getListPair()
}

const formatingKlineArr = ([openTime, open, high, low, close, volume]: (string | number)[]) => {
  open = Number(open)
  high = Number(high)
  low = Number(low)
  close = Number(close)
  volume = Number(volume)
  return {
    time: openTime,
    open,
    high,
    low,
    close,
    volume,
    isBarClosed: true,
    isLastBar: false,
  }
}

export const getKlines = async (
  baseUrl: string,
  {
    symbol,
    interval,
    periodParams,
  }: {
    symbol: string
    interval: ResolutionString
    periodParams: PeriodParams
  }
) => {
  let { firstDataRequest, to } = periodParams
  // @ts-ignore
  const timeFrame = intervals[interval] // set interval
  // This handler will update later.
  try {
    const response = await axios.get(`${baseUrl}/api/candles`, {
      params: {
        limit: 320,
        symbol: symbol,
        'time-frame': timeFrame,
        until: firstDataRequest ? 0 : Number(to) * 1000,
      },
    })
    const data = response.data.data
    return data.items.reverse().map(formatingKlineArr)
  } catch (e) {
    return []
  }
}

export const subscribeKline = async (
  baseSocketUrl: string,
  { symbol, interval, uniqueID }: { symbol: string; interval: string; uniqueID: string },
  callback: (bar: Bar) => void
) => {
  // @ts-ignore
  interval = intervals[interval] // set interval

  const prefix = pairsControllers.getPrefix()
  const topic = `${prefix}${symbol}@kline_${interval}`

  // Create Socket.IO connection
  const socket: Socket = io(baseSocketUrl || '', {
    transports: ['websocket'],
    reconnection: true,
  })

  socket.on('connect', () => {
    // Subscribe to kline topic
    socket.emit('subscribe', topic)
  })

  socket.on('kline', (data: any) => {
    try {
      if (data?.candle) {
        // @ts-ignore
        callback(formatingKlineArr(data.candle))
      }
    } catch (e) {
      // Ignore parse errors
    }
  })

  socket.on('error', (error) => {
    console.error('Socket.IO error:', error)
  })

  socket.on('disconnect', () => {
    // Connection closed
  })
}

// export const unsubscribeKline = (uniqueID: string) => {};

// @ts-ignore
export const checkInterval = (interval: string) => !!intervals[interval]
