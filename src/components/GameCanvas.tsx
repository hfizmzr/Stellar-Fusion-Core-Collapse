import { useRef, useCallback, forwardRef, useImperativeHandle } from 'react'
import { View, type GestureResponderEvent } from 'react-native'
import { WebView, type WebViewMessageEvent } from 'react-native-webview'
import { GAME_HTML } from '../engine/gameHTML'

export interface GameMessage {
  type: 'DECODE_DONE' | 'ENGINE_START' | 'READY' | 'FUSION' | 'IRON_COUNT' | 'IRON_WARNING' | 'GAME_OVER' | 'RESTARTED' | 'SHRINK' | 'ERR'
  elementId?: string
  score?: number
  count?: number
  reason?: string
  ironCount?: number
  shrinkLevel?: number
  msg?: string
  url?: string
  line?: number
  stack?: string
}

export interface GameCanvasRef {
  drop: (x: number) => void
  dropSpecific: (x: number, elementId: string) => void
  restart: () => void
}

interface Props {
  onGameMessage: (msg: GameMessage) => void
}

const GameCanvas = forwardRef<GameCanvasRef, Props>(({ onGameMessage }, ref) => {
  const webRef = useRef<WebView>(null)

  const exec = useCallback((fn: string, ...args: unknown[]) => {
    const js = args.length
      ? `try{window.__${fn}(${args.map(a => JSON.stringify(a)).join(',')});}catch(e){};true;`
      : `try{window.__${fn}();}catch(e){};true;`
    webRef.current?.injectJavaScript(js)
  }, [])

  useImperativeHandle(ref, () => ({
    drop: (x: number) => {
      exec('drop', x)
    },
    dropSpecific: (x: number, elementId: string) => {
      exec('dropSpecific', x, elementId)
    },
    restart: () => {
      exec('restart')
    },
  }))

  const handleMessage = useCallback((e: WebViewMessageEvent) => {
    try {
      const data: GameMessage = JSON.parse(e.nativeEvent.data)
      console.log('[RN MSG]', data.type, data)
      onGameMessage(data)
    } catch { /* ignore malformed */ }
  }, [onGameMessage])

  const handleTouch = useCallback((e: GestureResponderEvent) => {
    const x = e.nativeEvent.pageX
    console.log('[RN GRANT] pageX:' + Math.round(x))
    exec('drop', x)
  }, [exec])

  return (
    <View
      style={{ flex: 1 }}
      onStartShouldSetResponderCapture={() => true}
      onResponderGrant={handleTouch}
    >
      <WebView
        ref={webRef}
        source={{ html: GAME_HTML }}
        style={{ flex: 1, backgroundColor: '#0a0a2e' }}
        onMessage={handleMessage}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        originWhitelist={['*']}
      />
    </View>
  )
})

GameCanvas.displayName = 'GameCanvas'
export default GameCanvas
