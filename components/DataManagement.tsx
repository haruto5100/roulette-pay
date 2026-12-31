'use client'

import { useRef } from 'react'
import { EventGroup } from '@/types'
import { useFeedback } from '@/components/ui/Feedback'
import { parseBackup, serializeBackup } from '@/lib/backup'
import { toLocalDateString } from '@/lib/date'
import { downloadJson } from '@/lib/download'
import { importEvents, saveFailureMessage } from '@/lib/storage'

type Props = { events: EventGroup[]; onDone: () => void }

export default function DataManagement({ events, onDone }: Props) {
    const inputRef = useRef<HTMLInputElement>(null)
    const { notify, confirm } = useFeedback()

    const handleExport = () => {
        const now = new Date()
        downloadJson(`roulette-pay-${toLocalDateString(now)}.json`, serializeBackup(events, now))
        onDone()
    }

    const handleImport = async (file: File) => {
        const backup = parseBackup(await file.text().catch(() => ''))
        if (!backup) {
            notify('Roulette Payの書き出しファイルではないため、読み込めませんでした', 'error')
            return
        }
        if (backup.events.length === 0) {
            notify('読み込める会がありませんでした', 'error')
            return
        }
        const skipped = backup.skipped > 0 ? `\n壊れている${backup.skipped}件は読み込みません。` : ''
        const accepted = await confirm({
            title: `${backup.events.length}件の会を読み込みますか？`,
            message: `今あるデータは残し、足りない分だけ追加します。${skipped}`,
            action: '読み込む',
        })
        if (!accepted) return

        const result = importEvents(backup.events)
        if (!result.ok) {
            notify(saveFailureMessage(result.reason), 'error')
            return
        }
        notify('読み込みました')
        onDone()
    }

    return (
        <section aria-labelledby="backup" className="space-y-4">
            <h3 id="backup" className="font-semibold">データのバックアップ</h3>
            <p className="text-sm leading-relaxed text-white/80">
                データはこの端末のブラウザにだけ保存されています。機種変更や故障に備えて、ファイルに書き出しておけます。
            </p>
            <div className="flex gap-3">
                <button onClick={() => inputRef.current?.click()} className="btn-glass flex-1">
                    読み込む
                </button>
                <button onClick={handleExport} disabled={events.length === 0} className="btn-primary flex-1">
                    書き出す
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
