import { EventGroup, Member } from '@/types'

export type MemberStat = { member: Member; index: number; total: number; count: number }
export type StatKey = 'total' | 'count'

// メンバーごとの支払総額と回数。外した人は、支払いがある場合だけ含める。
export function memberStats(event: Pick<EventGroup, 'members' | 'payments'>): MemberStat[] {
    const shares = event.payments.flatMap((p) => p.shares)
    return event.members
        .map((member, index) => {
            const own = shares.filter((s) => s.memberId === member.id)
            return { member, index, total: own.reduce((sum, s) => sum + s.amount, 0), count: own.length }
        })
        .filter((s) => !s.member.archived || s.count > 0)
}

// 多い順に並べる。同じ値なら同じ順位（1, 1, 3…）
export function rankStats(stats: MemberStat[], key: StatKey): (MemberStat & { rank: number })[] {
    return [...stats]
        .sort((a, b) => b[key] - a[key])
        .map((s, _, sorted) => ({ ...s, rank: sorted.findIndex((o) => o[key] === s[key]) + 1 }))
}
