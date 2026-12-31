import { describe, expect, it } from 'vitest'
import { mergeEvents, parseBackup, serializeBackup } from '@/lib/backup'
import { EventGroup } from '@/types'

const pay = (id: string, totalAmount = 100) => ({
    id,
    totalAmount,
    memo: '',
    date: '2026-12-31',
    shares: [{ memberId: 'a', amount: totalAmount }],
})
const event: EventGroup = {
    id: 'e1',
    name: '忘年会',
    members: [{ id: 'a', name: 'A', archived: true }],
    payments: [pay('p1')],
}

describe('書き出しと読み込み', () => {
    it('書き出した内容をそのまま読み込める', () => {
        const text = serializeBackup([event], new Date())
        expect(parseBackup(text)).toEqual({ events: [event], skipped: 0 })
    })

    it('壊れた会は除き、件数を返す', () => {
        const data = JSON.parse(serializeBackup([event], new Date()))
        data.events.push({ id: 'bad' })
        expect(parseBackup(JSON.stringify(data))).toEqual({ events: [event], skipped: 1 })
    })

    it.each(['', 'null', '[]', '{"app":"other","version":1,"events":[]}'])(
        '別のファイル（%s）を拒否する',
        (text) => expect(parseBackup(text)).toBeNull()
    )
})

describe('mergeEvents', () => {
    it('今ある内容を優先し、足りないものだけ加える', () => {
        const incoming: EventGroup = {
            ...event,
            name: '古い名前',
            members: [{ id: 'a', name: '古いA' }, { id: 'b', name: 'B' }],
            payments: [pay('p1', 999), pay('p2')],
        }
        expect(mergeEvents([event], [incoming, { ...event, id: 'e2' }])).toEqual([
            { ...event, members: [...event.members, { id: 'b', name: 'B' }], payments: [pay('p1'), pay('p2')] },
            { ...event, id: 'e2' },
        ])
    })

    it('同じファイルを2回読み込んでも増えない', () => {
        expect(mergeEvents([event], [event, event])).toEqual([event])
    })
})
