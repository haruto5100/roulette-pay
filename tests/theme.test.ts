import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { THEMES, toThemeId } from '@/lib/theme'

const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')

type Rgb = [number, number, number]
const WHITE: Rgb = [255, 255, 255]

function readTheme(id: string): Record<string, string> {
    const block = css.match(new RegExp(`\\[data-theme='${id}'\\] \\{([^}]*)\\}`))?.[1] ?? ''
    return Object.fromEntries(Array.from(block.matchAll(/--([\w-]+): (#\w+);/g), (m) => [m[1], m[2]]))
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb
const alpha = (hex: string) => (hex.length === 9 ? parseInt(hex.slice(7), 16) / 255 : 1)
const mix = (over: Rgb, under: Rgb, a: number) => over.map((v, i) => v * a + under[i] * (1 - a)) as Rgb

function luminance(color: Rgb): number {
    const [r, g, b] = color.map((v) => {
        const c = v / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: Rgb, b: Rgb): number {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
    return (light + 0.05) / (dark + 0.05)
}

describe.each(THEMES)('配色「$label」', ({ id }) => {
    const theme = readTheme(id)

    it('すべての色が定義されている', () => {
        expect(Object.keys(theme).sort()).toEqual(Object.keys(readTheme('aurora')).sort())
        expect(Object.keys(theme)).toHaveLength(12)
    })

    it.each(['glow-1', 'glow-2', 'glow-3', 'glow-4'])('%sの一番明るい所でも、ガラスの上の文字が読める', (glow) => {
        const light = mix(rgb(theme[glow]), rgb(theme.background), alpha(theme[glow]))
        const glass = mix(WHITE, light, 0.13)
        expect(contrast(mix(WHITE, glass, 0.75), glass)).toBeGreaterThanOrEqual(4.5)
    })

    it('主なボタンの白い文字と、強調色が見分けられる', () => {
        expect(contrast(WHITE, rgb(theme['primary-from']))).toBeGreaterThanOrEqual(4.5)
        expect(contrast(WHITE, rgb(theme['primary-to']))).toBeGreaterThanOrEqual(4.5)
        expect(contrast(rgb(theme.accent), rgb(theme['surface-solid']))).toBeGreaterThanOrEqual(3)
    })
})

it('知らない配色は初期値に戻す', () => {
    expect(toThemeId('ocean')).toBe('ocean')
    expect(toThemeId('unknown')).toBe('aurora')
    expect(toThemeId(undefined)).toBe('aurora')
})
