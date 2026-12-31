const KEY = 'roulette-pay-settings'

export const SPIN_SECONDS = [5, 10, 20]
export const SLICES = [1, 2, 3, 4, 5]

export type RouletteSettings = { spinSeconds: number; slicesPerMember: number }

const DEFAULTS: RouletteSettings = { spinSeconds: 20, slicesPerMember: 1 }

// 前回選んだルーレットの設定。読めない値は初期値に戻す
export function loadSettings(): RouletteSettings {
    if (typeof window === 'undefined') return DEFAULTS
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}')
        return {
            spinSeconds: SPIN_SECONDS.includes(saved?.spinSeconds) ? saved.spinSeconds : DEFAULTS.spinSeconds,
            slicesPerMember: SLICES.includes(saved?.slicesPerMember) ? saved.slicesPerMember : DEFAULTS.slicesPerMember,
        }
    } catch {
        return DEFAULTS
    }
}

export function saveSettings(settings: RouletteSettings): void {
    try {
        localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
        // 設定は覚えられなくても操作に支障がないため、何もしない
    }
}
