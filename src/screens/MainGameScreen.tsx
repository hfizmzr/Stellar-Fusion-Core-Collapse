import { useRef, useState, useCallback } from 'react'
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native'
import GameCanvas, { type GameCanvasRef, type GameMessage } from '../components/GameCanvas'
import SupernovaGameOverScreen from './SupernovaGameOverScreen'
import { ELEMENTS } from '../engine/ElementData'

const SHRINK_AT = 10

interface Props {
  onBackToHome?: () => void
}

export default function MainGameScreen({ onBackToHome }: Props) {
  const canvasRef = useRef<GameCanvasRef>(null)
  const [score, setScore] = useState(0)
  const [ironCount, setIronCount] = useState(0)
  const [shrinkLevel, setShrinkLevel] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [gameOverReason, setGameOverReason] = useState<string | undefined>()
  const [finalScore, setFinalScore] = useState(0)
  const [finalIron, setFinalIron] = useState(0)
  const [nextElementId, setNextElementId] = useState('H')

  const randomNextElement = useCallback(() => {
    const weights = [40, 25, 15, 10, 6, 3, 0]
    const total = weights.reduce((a, b) => a + b, 0)
    let r = Math.random() * total
    for (let i = 0; i < ELEMENTS.length; i++) {
      r -= weights[i]
      if (r <= 0) { setNextElementId(ELEMENTS[i].id); return }
    }
    setNextElementId('H')
  }, [])

  const handleGameMessage = useCallback((msg: GameMessage) => {
    switch (msg.type) {
      case 'READY':
        setShrinkLevel(msg.shrinkLevel ?? 0)
        break
      case 'FUSION':
        setScore(msg.score ?? 0)
        randomNextElement()
        break
      case 'IRON_COUNT':
        setIronCount(msg.count ?? 0)
        setShrinkLevel(msg.shrinkLevel ?? 0)
        break
      case 'SHRINK':
        setShrinkLevel(msg.shrinkLevel ?? 0)
        break
      case 'GAME_OVER':
        setGameOverReason(msg.reason)
        setFinalScore(msg.score ?? 0)
        setFinalIron(msg.ironCount ?? 0)
        setGameOver(true)
        break
      case 'RESTARTED':
        setScore(0)
        setIronCount(0)
        setShrinkLevel(0)
        setGameOver(false)
        setGameOverReason(undefined)
        randomNextElement()
        break
    }
  }, [randomNextElement])

  const handleRestart = useCallback(() => {
    canvasRef.current?.restart()
  }, [])

  const nextElement = ELEMENTS.find(e => e.id === nextElementId)

  return (
    <View style={styles.container}>
      <GameCanvas ref={canvasRef} onGameMessage={handleGameMessage} />

      <View style={styles.overlay} pointerEvents="none">
        <View style={styles.topBar}>
          <View style={styles.scoreBlock}>
            <Text style={styles.scoreLabel}>MASS</Text>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>

          <View style={styles.centerBlock}>
            <Text style={styles.stageLabel}>STAGE {shrinkLevel}</Text>
          </View>

          <View style={styles.nextBlock}>
            <Text style={styles.nextLabel}>NEXT</Text>
            {nextElement && (
              <View style={[styles.nextCircle, { backgroundColor: nextElement.color, width: nextElement.radius + 4, height: nextElement.radius + 4, borderRadius: (nextElement.radius + 4) / 2 }]}>
                <Text style={styles.nextSymbol}>{nextElement.label}</Text>
              </View>
            )}
          </View>
        </View>

        {ironCount > 0 && (
          <View style={styles.ironBar}>
            <View style={[styles.ironFill, { width: `${Math.min(100, (ironCount / SHRINK_AT) * 100)}%` }]} />
            <Text style={styles.ironText}>Iron {ironCount}/{SHRINK_AT}</Text>
          </View>
        )}

        <Text style={styles.hint}>Tap to drop elements</Text>
      </View>

      {onBackToHome && (
        <TouchableOpacity style={styles.backButton} onPress={onBackToHome} activeOpacity={0.7}>
          <Text style={styles.backButtonText}>{'<'}</Text>
        </TouchableOpacity>
      )}

      {gameOver && (
        <SupernovaGameOverScreen
          score={finalScore}
          ironCount={finalIron}
          reason={gameOverReason}
          onRestart={handleRestart}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a2e',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 50,
  },
  scoreBlock: {
    alignItems: 'center',
  },
  scoreLabel: {
    color: '#888',
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  scoreValue: {
    color: '#fff',
    fontSize: 24,
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
  centerBlock: {
    alignItems: 'center',
    paddingTop: 8,
  },
  stageLabel: {
    color: '#FFD700',
    fontSize: 11,
    fontFamily: 'monospace',
    letterSpacing: 2,
    opacity: 0.9,
  },
  nextBlock: {
    alignItems: 'center',
  },
  nextLabel: {
    color: '#888',
    fontSize: 10,
    fontFamily: 'monospace',
    letterSpacing: 2,
    marginBottom: 4,
  },
  nextCircle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextSymbol: {
    color: '#000',
    fontSize: 8,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  ironBar: {
    position: 'absolute',
    bottom: 80,
    left: 16,
    right: 16,
    height: 20,
    backgroundColor: '#1a1a3e',
    borderRadius: 10,
    overflow: 'hidden',
  },
  ironFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: '#CC663344',
    borderRadius: 10,
  },
  ironText: {
    color: '#CC6633',
    fontSize: 10,
    fontFamily: 'monospace',
    textAlign: 'center',
    lineHeight: 20,
  },
  hint: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    color: '#555',
    fontSize: 12,
    fontFamily: 'monospace',
    opacity: 0.6,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
})
