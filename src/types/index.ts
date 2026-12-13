export interface SetEntry { w: number; r: number; done: boolean }
export interface Item { exId: string; sets: SetEntry[]; rpe: number; note?: string }
export interface Exercise { id: string; name: string; primary: string; secondary: string[]; rest: number; inc: number; cue: string }
export interface Session { day: number; items: Item[]; startedAt: number | null }
export interface Performance { sets: SetEntry[]; rpe: number; fails: number }
export interface Workout { id: string; date: string; cat: string; exercises: string[]; tonnage: number; sets: number; items?: Item[]; at?: number }
