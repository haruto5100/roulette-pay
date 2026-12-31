import { describe, expect, it } from 'vitest'
import { addMember, addPayment, removeMember, removePayment } from '@/lib/event'
import { EventGroup, Payment } from '@/types'

const payment: Payment = {
    id: 'p1',
    totalAmount: 1000,
    memo: '',
    date: '2026-12-31',
    shares: [{ memberId: 'a', amount: 1000 }],
}
const event: EventGroup = {
    id: 'e1',
    name: '忘年会',
    members: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
    ],
    payments: [payment],
}

describe('メンバーの削除と追加', () => {
    it('履歴のないメンバーは削除する', () => {
        expect(removeMember(event, 'b').members).toEqual([{ id: 'a', name: 'A' }])
    })

    it('履歴のあるメンバーは非表示にし、同名の追加で復帰する', () => {
        const removed = removeMember(event, 'a')
        expect(removed.members[0]).toEqual({ id: 'a', name: 'A', archived: true })

        const restored = addMember(removed, { id: 'new', name: 'A' })
        expect(restored.members).toHaveLength(2)
        expect(restored.members[0]).toMatchObject({ id: 'a', archived: false })
    })

    it('同名のメンバーは二重に追加しない', () => {
        expect(addMember(event, { id: 'new', name: 'B' })).toBe(event)
    })
})

describe('支払いの追加と削除', () => {
    it('既存の記録を残して追加・削除する', () => {
        const added = addPayment(event, { ...payment, id: 'p2' }, [event.members[0]])
        expect(added.payments.map((p) => p.id)).toEqual(['p1', 'p2'])
        expect(added.members).toEqual(event.members)
        expect(removePayment(added, 'p1').payments.map((p) => p.id)).toEqual(['p2'])
    })

    it('途中で削除された支払者の名前を残す', () => {
        const added = addPayment(event, payment, [{ id: 'gone', name: 'C' }])
        expect(added.members).toContainEqual({ id: 'gone', name: 'C', archived: true })
    })
})
