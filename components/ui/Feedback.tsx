'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import Sheet from '@/components/ui/Sheet'

type ConfirmOptions = {
    title: string
    message: string
    action: string
    danger?: boolean
}

type Feedback = {
    notify: (message: string, kind?: 'success' | 'error') => void
    confirm: (options: ConfirmOptions) => Promise<boolean>
}

const FeedbackContext = createContext<Feedback | null>(null)

export function useFeedback(): Feedback {
    const feedback = useContext(FeedbackContext)
    if (!feedback) throw new Error('FeedbackProviderの中で使ってください')
    return feedback
}

type ToastState = { id: number; message: string; kind: 'success' | 'error' }

function Toast({ toast, onDone }: { toast: ToastState; onDone: () => void }) {
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        // 開いているシートよりも手前に出す
        ref.current?.showPopover?.()
        const timer = setTimeout(onDone, toast.kind === 'error' ? 4500 : 2500)
        return () => clearTimeout(timer)
    }, [toast, onDone])

    return (
        <div
            ref={ref}
            popover="manual"
            role={toast.kind === 'error' ? 'alert' : 'status'}
            onClick={onDone}
            className="toast glass-strong"
        >
            <span aria-hidden="true" className={toast.kind === 'error' ? 'text-rose-300' : 'text-emerald-300'}>
                {toast.kind === 'error' ? '！ ' : '✓ '}
            </span>
            {toast.message}
        </div>
    )
}

export default function FeedbackProvider({ children }: { children: React.ReactNode }) {
    const [toast, setToast] = useState<ToastState | null>(null)
    const [question, setQuestion] = useState<
        (ConfirmOptions & { resolve: (answer: boolean) => void }) | null
    >(null)
    const nextId = useRef(0)

    const notify = useCallback<Feedback['notify']>((message, kind = 'success') => {
        setToast({ id: nextId.current++, message, kind })
    }, [])
    const confirm = useCallback<Feedback['confirm']>(
        (options) => new Promise((resolve) => setQuestion({ ...options, resolve })),
        []
    )
    const clearToast = useCallback(() => setToast(null), [])
    const feedback = useMemo(() => ({ notify, confirm }), [notify, confirm])

    const answer = (value: boolean) => {
        question?.resolve(value)
        setQuestion(null)
    }

    return (
        <FeedbackContext.Provider value={feedback}>
            {children}
            {question && (
                <Sheet title={question.title} onClose={() => answer(false)}>
                    <p className="whitespace-pre-line text-sm leading-relaxed text-white/80">{question.message}</p>
                    <div className="mt-6 flex gap-3">
                        <button data-autofocus onClick={() => answer(false)} className="btn-glass flex-1">
                            やめる
                        </button>
                        <button
                            onClick={() => answer(true)}
                            className={`${question.danger ? 'btn-danger' : 'btn-primary'} flex-1`}
                        >
                            {question.action}
                        </button>
                    </div>
                </Sheet>
            )}
            {toast && <Toast key={toast.id} toast={toast} onDone={clearToast} />}
        </FeedbackContext.Provider>
    )
}
