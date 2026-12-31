import { beforeEach, describe, expect, it, vi } from 'vitest'
import { formatDate, yen } from '@/lib/format'
import { loadSettings, saveSettings } from '@/lib/settings'
import { memberStats, rankStats } from '@/lib/stats'

describe('表示の形式', () => {
    it('日付に曜日を付け、形式が違えばそのまま返す', () => {
        expect(formatDate('2026-12-31')).toBe('2026/12/31(木)')
        expect(formatDate('2027-01-01')).toBe('2027/1/1(金)')
        expect(formatDate('不明')).toBe('不明')
    })

    it('金額を3桁ごとに区切る', () => expect(yen(1234567)).toBe('¥1,234,567'))
})

describe('ランキング', () => {
    const pay = (memberId: string, amount: number) => ({
        id: `${memberId}${amount}`,
        totalAmount: amount,
        memo: '',
        date: '2026-12-31',
        shares: [{ memberId, amount }],
    })
    const members = [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
        { id: 'c', name: 'C', archived: true },
        { id: 'd', name: 'D', archived: true },
    ]
    const stats = memberStats({ members, payments: [pay('a', 100), pay('a', 200), pay('c', 1000)] })

    it('未払いの人は含め、外した人は支払いがあるときだけ含める', () => {
        expect(stats.map((s) => [s.member.id, s.total, s.count])).toEqual([
            ['a', 300, 2],
            ['b', 0, 0],
            ['c', 1000, 1],
        ])
    })

    it('金額と回数で並べ替え、同じ値は同じ順位にする', () => {
        expect(rankStats(stats, 'total').map((s) => s.member.id)).toEqual(['c', 'a', 'b'])
        expect(rankStats(stats, 'count').map((s) => s.member.id)).toEqual(['a', 'c', 'b'])
        const tied = stats.map((s, i) => ({ ...s, total: i === 0 ? 1 : 5 }))
        expect(rankStats(tied, 'total').map((s) => s.rank)).toEqual([1, 1, 3])
    })
})

describe('ルーレットの設定', () => {
    let saved: string | null
    beforeEach(() => {
        saved = null
        vi.stubGlobal('window', {})
        vi.stubGlobal('localStorage', {
            getItem: () => saved,
            setItem: (_: string, value: string) => {
                saved = value
            },
        })
    })

    it('前回の設定を読み戻す', () => {
        saveSettings({ spinSeconds: 5, slicesPerMember: 3 })
        expect(loadSettings()).toEqual({ spinSeconds: 5, slicesPerMember: 3 })
    })

    it.each([null, 'null', '{壊れた', '{"spinSeconds":-1,"slicesPerMember":"x"}'])(
        '読めない設定（%s）は初期値に戻す',
        (value) => {
            saved = value
            expect(loadSettings()).toEqual({ spinSeconds: 20, slicesPerMember: 1 })
        }
    )
})
