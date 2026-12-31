'use client'

import { useState } from 'react'
import { isSubmitEnter } from '@/lib/keyboard'

type Props = {
    name: string
    label: string // 例: 会の名前
    onSave: (name: string) => boolean // 保存できたらtrue
    children: React.ReactNode // 通常時の名前の表示
}

export default function EditableName({ name, label, onSave, children }: Props) {
    const [draft, setDraft] = useState<string | null>(null)

    if (draft === null) {
        return (
            <div className="flex items-center gap-1 min-w-0">
                {children}
                <button
                    aria-label={`${label}「${name}」を変更`}
                    onClick={() => setDraft(name)}
                    className="flex-shrink-0 text-gray-500 hover:text-purple-300 transition-colors p-1"
                >
                    <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 13l-2 5 5-2L20.5 7.5a2.5 2.5 0 00-3.536-3.536L9 11.93V13z" />
                    </svg>
                </button>
            </div>
        )
    }

    const save = () => {
        const next = draft.trim()
        if (!next) return
        if (next === name || onSave(next)) setDraft(null)
    }

    return (
        <div className="flex flex-1 items-center gap-2 min-w-0">
            <input
                type="text"
                aria-label={label}
                value={draft}
                autoFocus
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                    if (isSubmitEnter(e)) save()
                    if (e.key === 'Escape' && !e.nativeEvent.isComposing) setDraft(null)
                }}
                className="flex-1 min-w-0 bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30"
            />
            <button onClick={save} className="flex-shrink-0 text-purple-300 hover:text-purple-200 text-sm font-bold p-1">
                保存
            </button>
            <button onClick={() => setDraft(null)} className="flex-shrink-0 text-gray-400 hover:text-white text-sm p-1">
                取消
            </button>
        </div>
    )
}
