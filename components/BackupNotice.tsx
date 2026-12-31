'use client'

import { downloadJson } from '@/lib/download'
import { Backup } from '@/lib/storage'

type Props = {
    backups: Backup[]
    onDelete: () => void
}

export default function BackupNotice({ backups, onDelete }: Props) {
    return (
        <div role="alert" className="glass space-y-3 rounded-3xl p-5">
            <p className="text-sm leading-relaxed">
                <span aria-hidden="true">⚠️ </span>
                一部のデータを読み込めなかったため、元の内容を退避しました。ファイルに保存しておくことをおすすめします。
            </p>
            <div className="flex gap-3">
                <button onClick={onDelete} className="btn-glass flex-1 px-3 text-sm">
                    退避データを削除
                </button>
                <button
                    onClick={() =>
                        downloadJson('roulette-pay-damaged-data.json', JSON.stringify(backups, null, 2))
                    }
                    className="btn-primary flex-1 px-3 text-sm"
                >
                    ファイルに保存
                </button>
            </div>
        </div>
    )
}
