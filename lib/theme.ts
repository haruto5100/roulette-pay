const KEY = 'roulette-pay-theme'

// 実際の色は app/globals.css の [data-theme='…'] で定義する
export const THEMES = [
    { id: 'aurora', label: 'オーロラ' },
    { id: 'ocean', label: 'オーシャン' },
    { id: 'forest', label: 'フォレスト' },
    { id: 'sunset', label: 'サンセット' },
    { id: 'sakura', label: 'サクラ' },
    { id: 'mono', label: 'モノクロ' },
] as const

export type ThemeId = (typeof THEMES)[number]['id']

export const DEFAULT_THEME: ThemeId = 'aurora'
const listeners = new Set<() => void>()

export function toThemeId(value: unknown): ThemeId {
    return THEMES.find((t) => t.id === value)?.id ?? DEFAULT_THEME
}

// 最初の描画より前に実行し、別の配色が一瞬見えるのを防ぐ
export const themeScript = `try{var t=localStorage.getItem('${KEY}');if(${JSON.stringify(
    THEMES.map((t) => t.id)
)}.indexOf(t)>=0)document.documentElement.dataset.theme=t}catch(e){}`

// ブラウザの上部やステータスバーの色を、背景に合わせる
export function syncBrowserColor(): void {
    const color = getComputedStyle(document.documentElement).getPropertyValue('--background').trim()
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color)
}

export function selectTheme(id: ThemeId): void {
    document.documentElement.dataset.theme = id
    syncBrowserColor()
    try {
        localStorage.setItem(KEY, id)
    } catch {
        // 覚えられなくても、今の画面には反映されているため何もしない
    }
    listeners.forEach((listener) => listener())
}

export function currentTheme(): ThemeId {
    return toThemeId(document.documentElement.dataset.theme)
}

export function subscribeTheme(onChange: () => void): () => void {
    listeners.add(onChange)
    return () => listeners.delete(onChange)
}
