'use client'

import { useEffect, useId, useRef } from 'react'
import Icon from '@/components/ui/Icon'

type Props = {
    title: string
    onClose: () => void
    children: React.ReactNode
}

// 下から出るシート。開いている間だけ描画する。
// 開いたときに入力を始める欄には data-autofocus を付ける。
export default function Sheet({ title, onClose, children }: Props) {
    const ref = useRef<HTMLDialogElement>(null)
    const pressedBackdrop = useRef(false)
    const titleId = useId()

    useEffect(() => {
        const dialog = ref.current
        dialog?.showModal()
        dialog?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
        return () => dialog?.close()
    }, [])

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            className="sheet glass-strong"
            onCancel={(e) => {
                // ファイル選択の取り消しも伝わってくるため、シート自身のものだけ扱う
                if (e.target !== e.currentTarget) return
                e.preventDefault()
                onClose()
            }}
            onClose={() => {
                if (!ref.current?.open) onClose()
            }}
            onPointerDown={(e) => {
                pressedBackdrop.current = e.target === e.currentTarget
            }}
            onClick={(e) => {
                if (pressedBackdrop.current && e.target === e.currentTarget) onClose()
            }}
        >
            <div className="px-5 pt-4" style={{ paddingBottom: 'max(1.5rem, var(--safe-bottom))' }}>
                <div className="mb-4 flex items-center justify-between gap-3">
                    <h2 id={titleId} className="min-w-0 truncate text-lg font-bold">{title}</h2>
                    <button type="button" aria-label="閉じる" onClick={onClose} className="btn-icon">
                        <Icon name="close" className="h-5 w-5" />
                    </button>
                </div>
                {children}
            </div>
        </dialog>
    )
}
