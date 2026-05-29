import { StyleSheet, View, Text, TouchableOpacity } from 'react-native'

interface Props {
  score: number
  ironCount: number
  reason?: string
  onRestart: () => void
}

export default function SupernovaGameOverScreen({ score, ironCount, reason, onRestart }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>SUPERNOVA</Text>
      <Text style={styles.subtitle}>Core Collapse</Text>

      <View style={styles.stats}>
        <Text style={styles.statLabel}>Final Mass</Text>
        <Text style={styles.statValue}>{score}</Text>
      </View>

      <View style={styles.stats}>
        <Text style={styles.statLabel}>Iron Accumulated</Text>
        <Text style={[styles.statValue, { color: '#CC6633' }]}>{ironCount}</Text>
      </View>

      <Text style={styles.lesson}>
        {reason === 'overflow'
          ? 'The core became too dense. Without fusion to hold it up, gravity won.'
          : 'Iron piled up until the star could no longer sustain itself.'}
      </Text>

      <TouchableOpacity style={styles.button} onPress={onRestart} activeOpacity={0.7}>
        <Text style={styles.buttonText}>FUSE AGAIN</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  title: {
    color: '#ff6644',
    fontSize: 42,
    fontWeight: 'bold',
    letterSpacing: 4,
    fontFamily: 'monospace',
  },
  subtitle: {
    color: '#fff',
    fontSize: 18,
    fontFamily: 'monospace',
    marginBottom: 40,
    opacity: 0.7,
  },
  stats: {
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    color: '#aaa',
    fontSize: 12,
    fontFamily: 'monospace',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  statValue: {
    color: '#fff',
    fontSize: 28,
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
  lesson: {
    color: '#888',
    fontSize: 13,
    fontFamily: 'monospace',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 20,
    marginBottom: 40,
    maxWidth: 280,
  },
  button: {
    backgroundColor: '#ff6644',
    paddingHorizontal: 40,
    paddingVertical: 14,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
})
