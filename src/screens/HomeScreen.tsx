import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native'
import { ELEMENT_MAP } from '../engine/ElementData'

interface Props {
  onStartGame: () => void
}

const REACTIONS = [
  { a: 'H', b: 'H', product: 'He', maxTier: false },
  { a: 'He', b: 'He', product: 'C', maxTier: false },
  { a: 'C', b: 'He', product: 'O', maxTier: false },
  { a: 'O', b: 'He', product: 'Ne', maxTier: false },
  { a: 'Ne', b: 'He', product: 'Si', maxTier: false },
  { a: 'Si', b: 'Si', product: 'Fe', maxTier: true },
]

export default function HomeScreen({ onStartGame }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>STELLAR FUSION</Text>
        <Text style={styles.subtitle}>Core Collapse</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>FUSION CHAIN</Text>
        <Text style={styles.sectionDesc}>
          Merge identical elements to climb the fusion chain. Iron is the end of the line — the star's core is doomed.
        </Text>

        <View style={styles.chain}>
          {REACTIONS.map((rxn, i) => {
            const elA = ELEMENT_MAP[rxn.a]
            const elB = ELEMENT_MAP[rxn.b]
            const elP = ELEMENT_MAP[rxn.product]
            if (!elA || !elB || !elP) return null
            return (
              <View key={i} style={styles.reactionRow}>
                <View style={styles.reactionPart}>
                  <View style={[styles.dot, { backgroundColor: elA.color }]} />
                  <Text style={styles.reactionLabel}>{elA.label}</Text>
                </View>
                <Text style={styles.operator}>+</Text>
                <View style={styles.reactionPart}>
                  <View style={[styles.dot, { backgroundColor: elB.color }]} />
                  <Text style={styles.reactionLabel}>{elB.label}</Text>
                </View>
                <Text style={styles.operator}>→</Text>
                <View style={styles.reactionPart}>
                  <View style={[styles.dot, { backgroundColor: elP.color }]} />
                  <Text style={styles.reactionLabel}>{elP.label}</Text>
                </View>
                {rxn.maxTier && <Text style={styles.maxTier}>(Max Tier)</Text>}
              </View>
            )
          })}
        </View>

        <View style={styles.rules}>
          <Text style={styles.ruleTitle}>HOW TO PLAY</Text>
          <Text style={styles.ruleItem}>• Tap anywhere to drop an element</Text>
          <Text style={styles.ruleItem}>• Identical elements fuse on contact</Text>
          <Text style={styles.ruleItem}>• After 10 Iron (Fe), the container shrinks 15%</Text>
          <Text style={styles.ruleItem}>• If elements pile up above the danger line for 3s, the core collapses — Game Over</Text>
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.button} onPress={onStartGame} activeOpacity={0.7}>
        <Text style={styles.buttonText}>START FUSION</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a2e',
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    color: '#ff6644',
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 4,
    fontFamily: 'monospace',
  },
  subtitle: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'monospace',
    marginTop: 4,
    opacity: 0.7,
    letterSpacing: 2,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'monospace',
    letterSpacing: 3,
    marginBottom: 8,
    opacity: 0.9,
  },
  sectionDesc: {
    color: '#888',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 18,
    marginBottom: 20,
  },
  chain: {
    backgroundColor: '#1a1a3e',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  reactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  reactionPart: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  reactionLabel: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'monospace',
    fontWeight: 'bold',
  },
  operator: {
    color: '#555',
    fontSize: 14,
    fontFamily: 'monospace',
    marginHorizontal: 8,
  },
  maxTier: {
    color: '#ff6644',
    fontSize: 10,
    fontFamily: 'monospace',
    marginLeft: 8,
    letterSpacing: 1,
  },
  rules: {
    backgroundColor: '#1a1a3e',
    borderRadius: 12,
    padding: 16,
  },
  ruleTitle: {
    color: '#fff',
    fontSize: 12,
    fontFamily: 'monospace',
    letterSpacing: 3,
    marginBottom: 12,
    opacity: 0.9,
  },
  ruleItem: {
    color: '#aaa',
    fontSize: 12,
    fontFamily: 'monospace',
    lineHeight: 20,
    marginBottom: 6,
  },
  button: {
    backgroundColor: '#ff6644',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'monospace',
    letterSpacing: 3,
  },
})
