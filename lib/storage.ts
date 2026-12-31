import { EventGroup } from '@/types'

const STORAGE_KEY = 'roulette-pay-data'
const BACKUP_PREFIX = `${STORAGE_KEY}-backup-`

export type SaveFailure = 'not-found' | 'save-failed'
export type SaveResult<T> = { ok: true; value: T } | { ok: false; reason: SaveFailure }

export type Backup = { key: string; raw: string }

function isRecord(v: unknown): v is Record<string, unknown> {
    return typeof v === 'object' && v !== null
}

function isMember(v: unknown): boolean {
    return isRecord(v) && typeof v.id === 'string' && typeof v.name === 'string'
}

function isPayment(v: unknown): boolean {
    return (
        isRecord(v) &&
        typeof v.id === 'string' &&
        typeof v.totalAmount === 'number' &&
        typeof v.memo === 'string' &&
        typeof v.date === 'string' &&
        Array.isArray(v.shares) &&
        v.shares.every(
            (s) => isRecord(s) && typeof s.memberId === 'string' && typeof s.amount === 'number'
        )
    )
}

function isEventGroup(v: unknown): v is EventGroup {
    return (
        isRecord(v) &&
        typeof v.id === 'string' &&
        typeof v.name === 'string' &&
        Array.isArray(v.members) &&
        v.members.every(isMember) &&
        Array.isArray(v.payments) &&
        v.payments.every(isPayment)
    )
}

function parseEvents(raw: string): { events: EventGroup[]; damaged: boolean } {
    try {
        const parsed: unknown = JSON.parse(raw)
        if (!Array.isArray(parsed)) return { events: [], damaged: true }
        const events = parsed.filter(isEventGroup)
        return { events, damaged: events.length !== parsed.length }
    } catch {
        return { events: [], damaged: true }
    }
}

// 壊れたデータは、元の内容を別のキーに退避してから、読める会だけに置き換える。
// 退避できなければ例外を投げ、元のデータには触れない。
function readEvents(): EventGroup[] {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return []

    const { events, damaged } = parseEvents(raw)
    if (damaged) {
        let stamp = Date.now()
        while (localStorage.getItem(`${BACKUP_PREFIX}${stamp}`) !== null) stamp++
        localStorage.setItem(`${BACKUP_PREFIX}${stamp}`, raw)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
    }
    return events
}

export function loadEvents(): EventGroup[] {
    if (typeof window === 'undefined') return []
    try {
        return readEvents()
    } catch {
        // 退避に失敗した場合も、読める会だけは表示する
        try {
            return parseEvents(localStorage.getItem(STORAGE_KEY) ?? '[]').events
        } catch {
            return []
        }
    }
}

export function getEvent(id: string): EventGroup | undefined {
    return loadEvents().find((e) => e.id === id)
}

// 画面が持つ古い内容で上書きしないよう、保存の直前に必ず最新を読み直す
function mutate(change: (events: EventGroup[]) => EventGroup[]): boolean {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(change(readEvents())))
        return true
    } catch {
        return false
    }
}

export function addEvent(event: EventGroup): SaveResult<EventGroup> {
    return mutate((events) => [...events, event])
        ? { ok: true, value: event }
        : { ok: false, reason: 'save-failed' }
}

export function updateEvent(
    id: string,
    change: (latest: EventGroup) => EventGroup
): SaveResult<EventGroup> {
    let updated: EventGroup | undefined
    const saved = mutate((events) =>
        events.map((e) => {
            if (e.id !== id) return e
            updated = change(e)
            return updated
        })
    )
    if (!saved) return { ok: false, reason: 'save-failed' }
    return updated ? { ok: true, value: updated } : { ok: false, reason: 'not-found' }
}

export function deleteEvent(id: string): SaveResult<null> {
    return mutate((events) => events.filter((e) => e.id !== id))
        ? { ok: true, value: null }
        : { ok: false, reason: 'save-failed' }
}

export function saveFailureMessage(reason: SaveFailure): string {
    return reason === 'not-found'
        ? 'この会は見つかりませんでした。別の画面で削除された可能性があります。'
        : '保存できませんでした。端末の空き容量やブラウザの設定を確認してください。'
}

// 別のタブでの変更を受け取る。戻り値を呼ぶと解除する。
export function subscribeEvents(onChange: () => void): () => void {
    const handler = (e: StorageEvent) => {
        if (e.key === STORAGE_KEY || e.key === null) onChange()
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
}

export function listBackups(): Backup[] {
    if (typeof window === 'undefined') return []
    try {
        return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
            .filter((key): key is string => key !== null && key.startsWith(BACKUP_PREFIX))
            .sort()
            .map((key) => ({ key, raw: localStorage.getItem(key) ?? '' }))
    } catch {
        return []
    }
}

export function deleteBackups(backups: Backup[]): void {
    backups.forEach(({ key }) => localStorage.removeItem(key))
}
