import { describe, expect, it } from 'vitest'
import { confirmPayer, getWinnerIndex } from '@/lib/roulette'

const [a, b, c] = ['a', 'b', 'c'].map((id) => ({ id, name: id }))

describe('getWinnerIndex', () => {
    it('針（真上）の位置にいるメンバーを返す', () => {
        // 4人: 3時から時計回りに 0,1,2,3。真上は3番の始点なので少しずらして判定する
        expect(getWinnerIndex(-0.1, 4, 1)).toBe(3)
        expect(getWinnerIndex(0.1, 4, 1)).toBe(2)
        expect(getWinnerIndex(Math.PI / 2 + 0.1, 4, 1)).toBe(1)
        expect(getWinnerIndex(Math.PI + 0.1, 4, 1)).toBe(0)
    })

    it('何周しても結果は変わらない', () => {
        expect(getWinnerIndex(0.1 + Math.PI * 20, 4, 1)).toBe(getWinnerIndex(0.1, 4, 1))
    })

    it.each([
        [2, 1],
        [3, 1],
        [5, 3],
        [7, 5],
    ])('%i人・%i分割で全員の当選範囲が等しい', (memberCount, slices) => {
        const perMember = 1000
        const steps = memberCount * perMember
        const wins = new Array(memberCount).fill(0)
        for (let i = 0; i < steps; i++) {
            wins[getWinnerIndex(((i + 0.5) / steps) * Math.PI * 2, memberCount, slices)]++
        }
        wins.forEach((n) => expect(Math.abs(n - perMember)).toBeLessThanOrEqual(slices))
    })
})

describe('confirmPayer', () => {
    it('全員が支払う場合、最後の1人を自動で確定する', () => {
        expect(confirmPayer([a, b], [], b, 2)).toEqual([b, a])
        expect(confirmPayer([a, b, c], [a], c, 3)).toEqual([a, c, b])
    })

    it('全員でなければ当選者だけを加える', () => {
        expect(confirmPayer([a, b], [], a, 1)).toEqual([a])
        expect(confirmPayer([a, b, c], [], a, 2)).toEqual([a])
        expect(confirmPayer([a, b, c], [a], b, 2)).toEqual([a, b])
    })
})
