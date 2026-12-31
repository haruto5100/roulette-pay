import { describe, expect, it } from 'vitest'
import { calculateShares, parseAmount } from '@/lib/calculation'
import { toLocalDateString } from '@/lib/date'

const members = ['a', 'b', 'c'].map((id) => ({ id, name: id }))

describe('calculateShares', () => {
    it('1人なら全額を負担する', () => {
        expect(calculateShares(1000, [members[0]], 'a')).toEqual([{ memberId: 'a', amount: 1000 }])
    })

    it('端数は最後に当選した人に加算する', () => {
        expect(calculateShares(1000, members, 'b').map((s) => s.amount)).toEqual([333, 334, 333])
    })

    it.each([1, 2, 3, 100, 3001, 99999])('%i円の負担額の合計が元の金額と一致する', (total) => {
        const sum = calculateShares(total, members, 'c').reduce((n, s) => n + s.amount, 0)
        expect(sum).toBe(total)
    })
})

describe('parseAmount', () => {
    it('1円以上の整数を受け付ける', () => {
        expect(parseAmount('1')).toBe(1)
        expect(parseAmount('3001')).toBe(3001)
    })

    it('全角の数字とカンマ区切りを読み替える', () => {
        expect(parseAmount('３００１')).toBe(3001)
        expect(parseAmount('12,300')).toBe(12300)
    })

    it.each(['', '0', '-5', '1e5', '100.9', 'abc', '1,5', '99999999999999999'])('"%s"を拒否する', (input) => {
        expect(parseAmount(input)).toBeNull()
    })
})

describe('toLocalDateString', () => {
    it('朝9時より前でも日本時間の日付になる', () => {
        expect(toLocalDateString(new Date('2026-12-31T08:00:00+09:00'))).toBe('2026-12-31')
        expect(toLocalDateString(new Date('2027-01-01T00:00:00+09:00'))).toBe('2027-01-01')
    })
})
