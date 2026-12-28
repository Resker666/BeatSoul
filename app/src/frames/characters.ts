import { frameCount, order, pose, type Pose } from './hd'
import type { Clip } from './score'

export interface Manifest {
  id: string
  name: string
  title: string
  background: string
  colors: { accent: string; secondary: string; highlight: string }
  size: [number, number]
  actions: Partial<Record<Clip, { label: string; portrait: [Pose, number, number, number] }>>
  frames: Record<string, { file: string; left: number; right: number; floor: number }>
}

// Only small manifests enter the JS bundle. The images load on selection.
declare const __CHARACTERS__: Manifest[]
export function prepareCharacter(data: Manifest) {
  const { id } = data
  const sequence = order.filter((clip) => data.actions[clip])
  if (!sequence.length || sequence.length !== Object.keys(data.actions).length)
    throw Error('Invalid actions in ' + id)
  for (const clip of sequence) {
    const { portrait } = data.actions[clip]!
    const required = [portrait[0], ...Array.from({ length: frameCount(clip) }, (_, i) => pose(clip, i))]
    for (const key of required) {
      if (!data.frames[key]) throw Error('Missing drawing ' + id + '/' + key + ' for ' + clip)
    }
  }
  return { ...data, sequence }
}
export const characters = __CHARACTERS__.map(prepareCharacter)
export type Character = ReturnType<typeof prepareCharacter>
