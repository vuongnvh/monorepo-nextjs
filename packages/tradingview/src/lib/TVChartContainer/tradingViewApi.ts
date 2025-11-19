/* eslint-disable import/no-anonymous-default-export */
import {
  HistoryCallback,
  IBasicDataFeed,
  LibrarySymbolInfo,
  OnReadyCallback,
  PeriodParams,
  ResolutionString,
  ResolveCallback,
  SearchSymbolsCallback,
  ServerTimeCallback,
  SubscribeBarsCallback,
  SymbolResolveExtension,
} from '../../charting_library'
import { pairsControllers } from '../services/pairs.service'
import {
  checkInterval,
  getExchangeServerTime,
  getKlines,
  getSymbols,
  subscribeKline,
} from './helpers'

const configurationData = () => {
  const configOverride = pairsControllers.getConfigDataFeed()
  return {
    supports_marks: false,
    supports_timescale_marks: false,
    supports_time: true,
    supported_resolutions: [
      '1',
      '3',
      '5',
      '15',
      '30',
      '60',
      '120',
      '240',
      '1D',
      '3D',
      '1W',
      '1M',
    ] as ResolutionString[],
    supports_search: false,
    supports_group_request: false,
    ...configOverride,
  }
}

const symbolInfo = (pair: any, symbolName: string): LibrarySymbolInfo => {
  const configurationDataRaw = configurationData()
  return {
    name: pair.symbol,
    description:
      (pair.baseAsset || pair?.base?.symbol) + '/' + (pair.quoteAsset || pair?.quote?.symbol),
    ticker: pair.symbol,
    session: '24x7',
    minmov: 1,
    pricescale: pair?.basisPoint || 100, // 	or 100
    has_intraday: true,
    has_daily: true,
    has_weekly_and_monthly: true,
    currency_code: pair.quoteAsset,
    full_name: symbolName,
    listed_exchange: 'Position Exchange',
    type: 'crypto',
    exchange: 'Position Exchange',
    timezone: 'Etc/UTC',
    format: 'price',
    supported_resolutions: configurationDataRaw.supported_resolutions as ResolutionString[],
  }
}

class Datafeed implements IBasicDataFeed {
  public baseSocketUrl: string
  public baseRestUrl: string

  constructor(baseSocketUrl: string, baseRestUrl: string) {
    this.baseRestUrl = baseRestUrl
    this.baseSocketUrl = baseSocketUrl
  }

  async getBars(
    symbolInfo: LibrarySymbolInfo,
    resolution: ResolutionString,
    periodParams: PeriodParams,
    onResult: HistoryCallback,
    onError: (reason: string) => void
  ): Promise<void> {
    const prefix = pairsControllers.getPrefix()
    const symbol = pairsControllers.getCurrentSymbol()
    if (!checkInterval(resolution)) {
      return onError('[getBars] Invalid interval')
    }
    try {
      const klines = await getKlines(this.baseRestUrl, {
        interval: resolution,
        symbol: `${prefix}${symbol}`,
        periodParams,
      })
      if (klines) {
        return onResult(klines, { noData: klines.length === 0 })
      }
    } catch (e) {
      return onError('Klines data error')
    }
  }

  onReady(callback: OnReadyCallback): void {
    const configurationDataRaw = configurationData()
    setTimeout(() => callback(configurationDataRaw)) // callback must be called asynchronously.
  }

  resolveSymbol(
    symbolName: string,
    onResolve: ResolveCallback,
    onError: (reason: string) => void,
    extension: SymbolResolveExtension | undefined
  ): void {
    // Get symbols
    getSymbols().then((symbols) => {
      const symbol = symbols.find(
        (i) =>
          `${i?.symbol}` === symbolName ||
          `${i?.spotManagerAddress?.toLowerCase()}` === symbolName.toLowerCase()
      )
      return symbol
        ? onResolve(symbolInfo(symbol, symbolName))
        : onError('[resolveSymbol]: symbol not found')
    })
  }

  searchSymbols(
    userInput: string,
    exchange: string,
    symbolType: string,
    onResult: SearchSymbolsCallback
  ): void {
    return
  }

  subscribeBars(
    symbolInfo: LibrarySymbolInfo,
    resolution: ResolutionString,
    onTick: SubscribeBarsCallback,
    listenerGuid: string,
    onResetCacheNeededCallback: () => void
  ): void {
    console.debug('[subscribeBars]: Method call with subscribeUID:', listenerGuid)
    const symbol = pairsControllers.getCurrentSymbol()
    subscribeKline(
      this.baseSocketUrl,
      { symbol: symbol, interval: resolution, uniqueID: listenerGuid },
      (cb) => onTick(cb)
    )
  }

  unsubscribeBars(listenerGuid: string): void {
    console.debug('[unsubscribeBars]: Method call with subscriberUID:', listenerGuid)
    // unsubscribeKline(listenerGuid);
  }

  getServerTime(callback: ServerTimeCallback): void {
    const time = getExchangeServerTime()
    callback(Math.floor(time / 1000))
  }
}

export default Datafeed
