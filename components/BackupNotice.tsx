'use client'

import { Backup } from '@/lib/storage'

type Props = {
    backups: Backup[]
    onDelete: () => void
}

export default function BackupNotice({ backups, onDelete }: Props) {
    const handleDownload = () => {
        const blob = new Blob([JSON.stringify(backups, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'roulette-pay-backup.json'
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
    }

    return (
        <div role="alert" className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-3">
            <p className="text-amber-200 text-sm">
                一部のデータを読み込めなかったため、元の内容を退避しました。ファイルに保存しておくことをおすすめします。
            </p>
            <div className="flex gap-3">
                <button
                    onClick={onDelete}
                    className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2.5 rounded-xl text-sm font-medium transition-all duration-200 active:scale-95"
                >
                    退避データを削除
                </button>
                <button
                    onClick={handleDownload}
                    className="flex-1 bg-amber-600 hover:bg-amber-500 text-white py-2.5 rounded-xl text-sm font-bold transition-all duration-200 active:scale-95"
                >
                    ファイルに保存
                </button>
            </div>
        </div>
    )
}
