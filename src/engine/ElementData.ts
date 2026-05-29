export interface ElementType {
  id: string
  label: string
  name: string
  radius: number
  color: string
  fusionIndex: number
  spawnWeight: number
}

export const ELEMENTS: ElementType[] = [
  { id: 'H', label: 'H', name: 'Hydrogen', radius: 14, color: '#FFFFFF', fusionIndex: 0, spawnWeight: 40 },
  { id: 'He', label: 'He', name: 'Helium', radius: 18, color: '#FFD700', fusionIndex: 1, spawnWeight: 25 },
  { id: 'C', label: 'C', name: 'Carbon', radius: 22, color: '#555555', fusionIndex: 2, spawnWeight: 15 },
  { id: 'O', label: 'O', name: 'Oxygen', radius: 26, color: '#4488FF', fusionIndex: 3, spawnWeight: 10 },
  { id: 'Ne', label: 'Ne', name: 'Neon', radius: 30, color: '#FF4444', fusionIndex: 4, spawnWeight: 6 },
  { id: 'Si', label: 'Si', name: 'Silicon', radius: 34, color: '#8888AA', fusionIndex: 5, spawnWeight: 3 },
  { id: 'Fe', label: 'Fe', name: 'Iron', radius: 38, color: '#CC6633', fusionIndex: 6, spawnWeight: 0 },
]

export const ELEMENT_MAP: Record<string, ElementType> = Object.fromEntries(
  ELEMENTS.map(e => [e.id, e])
)

export const FUSION_MATRIX: Record<string, string> = {
  'H-H': 'He',
  'He-He': 'C',
  'C-He': 'O',
  'O-He': 'Ne',
  'Ne-He': 'Si',
  'Si-Si': 'Fe',
}

export function getFusionProduct(id1: string, id2: string): string | null {
  return FUSION_MATRIX[`${id1}-${id2}`] ?? FUSION_MATRIX[`${id2}-${id1}`] ?? null
}
