'use client'

import { useId, useState } from 'react'
import Icon from '@/components/ui/Icon'
import Sheet from '@/components/ui/Sheet'
import { blockComposingEnter } from '@/lib/keyboard'

type Props = {
    title: string
    label: string
    initial?: string
    placeholder?: string
    submitLabel: string
    onSubmit: (name: string) => void
    onClose: () => void
    danger?: { label: string; onClick: () => void }
}

// 会やメンバーの名前を入力・変更するシート
export default function NameSheet({
    title,
    label,
    initial = '',
    placeholder,
    submitLabel,
    onSubmit,
    onClose,
    danger,
}: Props) {
    const id = useId()
    const [name, setName] = useState(initial)
    const trimmed = name.trim()

    return (
        <Sheet title={title} onClose={onClose}>
            <form
                onKeyDown={blockComposingEnter}
                onSubmit={(e) => {
                    e.preventDefault()
                    if (trimmed) onSubmit(trimmed)
                }}
            >
                <label htmlFor={id} className="label">{label}</label>
                <input
                    id={id}
                    type="text"
                    value={name}
                    placeholder={placeholder}
                    data-autofocus={initial ? undefined : true}
                    enterKeyHint="done"
                    autoComplete="off"
                    onChange={(e) => setName(e.target.value)}
                    className="field"
                />
                <button type="submit" disabled={!trimmed} className="btn-primary mt-4 w-full">
                    {submitLabel}
                </button>
            </form>
            {danger && (
                <button onClick={danger.onClick} className="btn-danger mt-3 w-full">
                    <Icon name="trash" className="h-5 w-5" />
                    {danger.label}
                </button>
            )}
        </Sheet>
    )
}
