import { useCallback, useEffect, useMemo } from 'react'
import {
  ChartingLibraryWidgetOptions,
  DatafeedConfiguration,
  IChartingLibraryWidget,
  ResolutionString,
  widget,
} from '../../charting_library'
import Datafeed from './tradingViewApi'
import { pairsControllers } from '../services/pairs.service'
import React from 'react'

declare global {
  interface Window {
    tvWidget: any
  }
}

export interface ITradingViewChart {
  symbol?: ChartingLibraryWidgetOptions['symbol']
  interval: ChartingLibraryWidgetOptions['interval']
  // BEWARE: no trailing slash is expected in feed URL
  datafeedUrl?: string
  libraryPath?: ChartingLibraryWidgetOptions['library_path']
  chartsStorageUrl?: ChartingLibraryWidgetOptions['charts_storage_url']
  chartsStorageApiVersion?: ChartingLibraryWidgetOptions['charts_storage_api_version']
  clientId?: ChartingLibraryWidgetOptions['client_id']
  userId?: ChartingLibraryWidgetOptions['user_id']
  fullscreen?: ChartingLibraryWidgetOptions['fullscreen']
  autosize?: ChartingLibraryWidgetOptions['autosize']
  studiesOverrides?: ChartingLibraryWidgetOptions['studies_overrides']
  containerId?: string
  container?: ChartingLibraryWidgetOptions['container']
}

interface TVChartContainerProps {
  // baseUrl for fetch kline data
  // example: https://apex-uat.position.exchange
  baseRestUrl: string
  // baseUrl for listen kline data from socket
  // example: wss://ws-uat.position.exchange
  baseSocketUrl: string
  // currentSymbol active in this widget. prefer memoized variable
  // format `symbol` from futures and `pairAddress` for DEX
  currentSymbol: string
  // format `f` from futures and `e` for DEX
  prefix: string
  basePath?: string
  // listPair is list for this widget. prefer memoized variable
  listPair: any[]
  widgetOptionsCustom?: Partial<ChartingLibraryWidgetOptions>
  // callback for get widget instance
  onWidgetRef?: (widget: IChartingLibraryWidget) => void
  // custom config of data feed
  configurationData?: Partial<DatafeedConfiguration>
  widgetRef?: any
}

let datafeedInstance: Datafeed

const TVChartContainer: React.FC<TVChartContainerProps> = ({
  prefix,
  currentSymbol,
  listPair,
  widgetOptionsCustom,
  onWidgetRef,
  baseRestUrl,
  baseSocketUrl,
  basePath = '',
  configurationData,
  widgetRef = {},
}) => {
  useEffect(() => {
    pairsControllers.initListPair(listPair, prefix, currentSymbol, configurationData)
  }, [listPair, prefix, currentSymbol, configurationData])

  const defaultProps: ITradingViewChart = useMemo(
    () => ({
      symbol: currentSymbol || 'BTCBUSD',
      interval: '15' as ResolutionString,
      containerId: 'tv_chart_container',
      container: 'tv_chart_container',
      datafeedUrl: 'https://demo_feed.tradingview.com',
      libraryPath: basePath + '/charting_library/',
      chartsStorageUrl: 'https://saveload.tradingview.com',
      chartsStorageApiVersion: '1.1',
      clientId: 'tradingview.com',
      userId: 'public_user_id',
      fullscreen: false,
      autosize: true,
      studiesOverrides: {},
    }),
    [currentSymbol]
  )

  const datafeed = useMemo(() => {
    if (!datafeedInstance) {
      datafeedInstance = new Datafeed(baseSocketUrl, baseRestUrl)
    }
    return datafeedInstance
  }, [baseSocketUrl, baseRestUrl])

  const drawTradingChart = useCallback(() => {
    const widgetOptions: ChartingLibraryWidgetOptions = {
      // debug: true,
      symbol: defaultProps.symbol,
      // BEWARE: no trailing slash is expected in feed URL
      datafeed: datafeed,
      interval: defaultProps.interval,
      container: defaultProps.containerId ?? '',
      library_path: defaultProps.libraryPath,
      theme: 'Dark',
      locale: 'en',
      disabled_features: ['use_localstorage_for_settings', 'header_saveload'],
      enabled_features: [],
      charts_storage_url: defaultProps.chartsStorageUrl,
      charts_storage_api_version: defaultProps.chartsStorageApiVersion,
      client_id: defaultProps.clientId,
      user_id: defaultProps.userId,
      fullscreen: defaultProps.fullscreen,
      autosize: defaultProps.autosize,
      studies_overrides: defaultProps.studiesOverrides,
      ...widgetOptionsCustom,
    }
    const tvWidget = new widget(widgetOptions)
    tvWidget.onChartReady(() => {
      window.tvWidget = tvWidget
      const list = tvWidget.chart().getPanes()
      if (list[1]) {
        ;(list[1] as any).setHeight(100)
      }
      tvWidget?.activeChart().executeActionById('drawingToolbarAction')
      if (onWidgetRef && typeof onWidgetRef === 'function') {
        onWidgetRef(tvWidget)
      }
    })
  }, [onWidgetRef, datafeed, defaultProps, widgetOptionsCustom])
  useEffect(() => {
    try {
      if (currentSymbol && typeof window !== 'undefined' && window && window.tvWidget) {
        // refecth chart when changing pair
        window.tvWidget?.setSymbol(
          currentSymbol,
          window.tvWidget?.activeChart().resolution(),
          () => {
            // callback when change symbol done
          }
        )
      }
    } catch (error) {
      // console.error(error);
      drawTradingChart()
    }
  }, [currentSymbol])
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if ((!window.tvWidget && datafeed) || (!widgetRef && datafeed && window.tvWidget)) {
        // eslint-disable-next-line new-cap
        drawTradingChart()
      }
    }
    // return () => {
    //   if (window.tvWidget !== null) {
    //     window.tvWidget?.remove();
    //   }
    // };
  }, [drawTradingChart])

  return <div style={{ width: '100%', height: '100%' }} id={defaultProps.containerId} />
}

export default TVChartContainer
