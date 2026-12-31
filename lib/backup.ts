import { EventGroup } from '@/types'
import { isEventGroup } from '@/lib/validation'

const APP = 'roulette-pay'
const VERSION = 1

export function serializeBackup(events: EventGroup[], exportedAt: Date): string {
    return JSON.stringify(
        { app: APP, version: VERSION, exportedAt: exportedAt.toISOString(), events },
        null,
        2
    )
}

// このアプリの書き出しファイルでなければnull。読めない会は件数だけ返す。
export function parseBackup(text: string): { events: EventGroup[]; skipped: number } | null {
    try {
        const data = JSON.parse(text)
        if (data?.app !== APP || data.version !== VERSION || !Array.isArray(data.events)) return null
        const events = data.events.filter(isEventGroup)
        return { events, skipped: data.events.length - events.length }
    } catch {
        return null
    }
}

function addMissing<T extends { id: string }>(current: T[], incoming: T[]): T[] {
    const ids = new Set(current.map((item) => item.id))
    return [...current, ...incoming.filter((item) => !ids.has(item.id))]
}

// 今あるデータは変更せず、足りない会・メンバー・支払いだけを加える
export function mergeEvents(current: EventGroup[], incoming: EventGroup[]): EventGroup[] {
    return incoming.reduce((events, added) => {
        if (!events.some((e) => e.id === added.id)) return [...events, added]
        return events.map((e) =>
            e.id === added.id
                ? {
                    ...e,
                    members: addMissing(e.members, added.members),
                    payments: addMissing(e.payments, added.payments),
                }
                : e
        )
    }, current)
}
