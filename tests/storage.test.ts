import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
    addEvent,
    deleteBackups,
    deleteEvent,
    getEvent,
    getSnapshot,
    importEvents,
    listBackups,
    loadEvents,
    subscribeEvents,
    updateEvent,
} from '@/lib/storage'
import { EventGroup } from '@/types'

const KEY = 'roulette-pay-data'
const makeEvent = (id: string): EventGroup => ({ id, name: id, members: [], payments: [] })

class FakeStorage {
    data = new Map<string, string>()
    full = false
    get length() {
        return this.data.size
    }
    key(i: number) {
        return Array.from(this.data.keys())[i] ?? null
    }
    getItem(key: string) {
        return this.data.get(key) ?? null
    }
    setItem(key: string, value: string) {
        if (this.full) throw new Error('QuotaExceededError')
        this.data.set(key, value)
    }
    removeItem(key: string) {
        this.data.delete(key)
    }
}

let storage: FakeStorage

beforeEach(() => {
    storage = new FakeStorage()
    vi.stubGlobal('window', { addEventListener: () => {}, removeEventListener: () => {} })
    vi.stubGlobal('localStorage', storage)
})

describe('通常の保存', () => {
    it('追加・更新・削除できる', () => {
        addEvent(makeEvent('e1'))
        addEvent(makeEvent('e2'))
        updateEvent('e1', (e) => ({ ...e, name: '新しい名前' }))
        expect(getEvent('e1')?.name).toBe('新しい名前')
        deleteEvent('e1')
        expect(loadEvents().map((e) => e.id)).toEqual(['e2'])
        expect(listBackups()).toEqual([])
    })

    it('更新時は、別のタブが保存した最新の内容を渡す', () => {
        addEvent(makeEvent('e1'))
        const other = { ...makeEvent('e1'), members: [{ id: 'a', name: 'A' }] }
        storage.setItem(KEY, JSON.stringify([other, makeEvent('e2')]))

        updateEvent('e1', (e) => ({ ...e, name: '変更' }))
        expect(loadEvents()).toEqual([{ ...other, name: '変更' }, makeEvent('e2')])
    })

    it('別のタブで削除された会を復活させない', () => {
        expect(updateEvent('gone', (e) => e)).toEqual({ ok: false, reason: 'not-found' })
        expect(loadEvents()).toEqual([])
    })
})

describe('壊れたデータ', () => {
    it.each(['{壊れたJSON', '{"a":1}', 'null'])('%s は退避してから初期化する', (raw) => {
        storage.setItem(KEY, raw)
        expect(loadEvents()).toEqual([])
        expect(listBackups().map((b) => b.raw)).toEqual([raw])

        loadEvents()
        expect(listBackups()).toHaveLength(1)
    })

    it('一部だけ壊れている場合、読める会は残す', () => {
        const raw = JSON.stringify([makeEvent('ok'), { id: 'bad' }])
        storage.setItem(KEY, raw)
        expect(loadEvents()).toEqual([makeEvent('ok')])
        expect(listBackups()[0].raw).toBe(raw)
    })

    it('退避できなければ元のデータを変更せず、保存も失敗にする', () => {
        const raw = JSON.stringify([makeEvent('ok'), { id: 'bad' }])
        storage.setItem(KEY, raw)
        storage.full = true
        expect(loadEvents()).toEqual([makeEvent('ok')])
        expect(addEvent(makeEvent('new'))).toEqual({ ok: false, reason: 'save-failed' })
        expect(storage.getItem(KEY)).toBe(raw)
    })

    it('退避データだけを削除できる', () => {
        storage.setItem(KEY, JSON.stringify([makeEvent('ok'), 1]))
        loadEvents()
        deleteBackups(listBackups())
        expect(listBackups()).toEqual([])
        expect(loadEvents()).toEqual([makeEvent('ok')])
    })
})

describe('保存の失敗', () => {
    it('例外を投げずに失敗を返し、既存のデータを保つ', () => {
        addEvent(makeEvent('e1'))
        storage.full = true
        const failed = { ok: false, reason: 'save-failed' }
        expect(addEvent(makeEvent('e2'))).toEqual(failed)
        expect(updateEvent('e1', (e) => ({ ...e, name: 'x' }))).toEqual(failed)
        expect(deleteEvent('e1')).toEqual(failed)
        expect(loadEvents()).toEqual([makeEvent('e1')])
    })
})

describe('画面への反映', () => {
    it('変更がなければ同じスナップショットを返す', () => {
        addEvent(makeEvent('e1'))
        const before = getSnapshot()
        expect(getSnapshot()).toBe(before)
        addEvent(makeEvent('e2'))
        expect(getSnapshot()).not.toBe(before)
        expect(getSnapshot().events).toHaveLength(2)
    })

    it('保存に成功したときだけ通知し、解除後は通知しない', () => {
        const onChange = vi.fn()
        const unsubscribe = subscribeEvents(onChange)
        addEvent(makeEvent('e1'))
        expect(onChange).toHaveBeenCalledTimes(1)
        storage.full = true
        addEvent(makeEvent('e2'))
        storage.full = false
        unsubscribe()
        addEvent(makeEvent('e3'))
        expect(onChange).toHaveBeenCalledTimes(1)
    })

    it('読み込んだ会を今のデータに加える', () => {
        addEvent(makeEvent('e1'))
        expect(importEvents([makeEvent('e1'), makeEvent('e2')]).ok).toBe(true)
        expect(loadEvents().map((e) => e.id)).toEqual(['e1', 'e2'])
    })
})
