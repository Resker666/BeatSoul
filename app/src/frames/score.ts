// Every slot is a complete drawing. The first and last drawings return
// the hands to the records, so only change clips at their boundary.
export const clips = {
  idle: { id: '01', beats: 4 },
  listen: { id: '02', beats: 4 },
  monitor: { id: '03', beats: 4 },
  dream: { id: '04', beats: 4 },
  left: { id: '05', beats: 2 },
  scratch: { id: '06', beats: 2 },
  duet: { id: '07', beats: 2 },
  mix: { id: '08', beats: 4 },
  nod: { id: '09', beats: 2 },
  sway: { id: '10', beats: 4 },
  toss: { id: '11', beats: 4 },
  cheer: { id: '12', beats: 4 },
  peace: { id: '13', beats: 4 },
  wave: { id: '14', beats: 4 },
  wings: { id: '15', beats: 4 },
  bow: { id: '16', beats: 4 },
} as const
export type Clip = keyof typeof clips
export type Selection = Clip | 'auto'
export interface Drawing {
  clip: Clip
  frame: number
  beat: number
}
