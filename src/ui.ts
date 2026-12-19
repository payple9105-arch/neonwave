import { create } from 'zustand'

export interface Toast { id: number; msg: string; kind: 'ok' | 'error' | 'info' }
interface Ui {
  toasts: Toast[]
  nowOpen: boolean
  recovery: boolean
  setNowOpen: (v: boolean) => void
  setRecovery: (v: boolean) => void
  push: (msg: string, kind: Toast['kind']) => void
  dismiss: (id: number) => void
}

let n = 0
export const useUi = create<Ui>((set, get) => ({
  toasts: [],
  nowOpen: false,
  recovery: false,
  setNowOpen: (nowOpen) => set({ nowOpen }),
  setRecovery: (recovery) => set({ recovery }),
  push: (msg, kind) => {
    const id = ++n
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, msg, kind }] }))
    setTimeout(() => get().dismiss(id), 4200)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export const toast = (msg: string, kind: Toast['kind'] = 'info') => useUi.getState().push(msg, kind)
