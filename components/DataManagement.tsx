'use client'

import { useRef } from 'react'
import { EventGroup } from '@/types'
import { parseBackup, serializeBackup } from '@/lib/backup'
import { toLocalDateString } from '@/lib/date'
import { downloadJson } from '@/lib/download'
import { importEvents, saveFailureMessage } from '@/lib/storage'

export default function DataManagement({ events }: { events: EventGroup[] }) {
    const inputRef = useRef<HTMLInputElement>(null)

    const handleExport = () => {
        const now = new Date()
        downloadJson(`roulette-pay-${toLocalDateString(now)}.json`, serializeBackup(events, now))
    }

    const handleImport = async (file: File) => {
        const backup = parseBackup(await file.text().catch(() => ''))
        if (!backup) {
            alert('Roulette Payの書き出しファイルではないため、読み込めませんでした。')
            return
        }
        if (backup.events.length === 0) {
            alert('読み込める会がありませんでした。')
            return
        }
        const skipped = backup.skipped > 0 ? `\n壊れている${backup.skipped}件は読み込みません。` : ''
        if (!confirm(`${backup.events.length}件の会を読み込みますか？\n今あるデータは残し、足りない分だけ追加します。${skipped}`)) return

        const result = importEvents(backup.events)
        alert(result.ok ? '読み込みました。' : saveFailureMessage(result.reason))
    }

    const buttonClass =
        'flex-1 bg-gray-800 hover:bg-gray-700 disabled:opacity-40 disabled:hover:bg-gray-800 text-gray-200 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 active:scale-95'

    return (
        <section aria-labelledby="data-management" className="border-t border-gray-800/50 pt-6 space-y-3">
            <h2 id="data-management" className="text-sm font-semibold text-gray-300">データのバックアップ</h2>
            <p className="text-xs text-gray-400">
                データはこの端末のブラウザにだけ保存されています。機種変更や故障に備えて書き出しておけます。
            </p>
            <div className="flex gap-3">
                <button onClick={handleExport} disabled={events.length === 0} className={buttonClass}>
                    書き出す
                </button>
                <button onClick={() => inputRef.current?.click()} className={buttonClass}>
                    読み込む
                </button>
            </div>
            <input
                ref={inputRef}
                type="file"
                accept="application/json,.json"
                aria-label="読み込むファイル"
                className="hidden"
                onChange={(e) => {
                    const file = e.target.files?.[0]
                    e.target.value = '' // 同じファイルをもう一度選べるようにする
                    if (file) void handleImport(file)
                }}
            />
        </section>
    )
}
