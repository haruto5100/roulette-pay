'use client'

import { useId, useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { Member, Payment } from '@/types'
import { calculateShares, parseAmount } from '@/lib/calculation'
import { toLocalDateString } from '@/lib/date'
import { yen } from '@/lib/format'
import { blockComposingEnter } from '@/lib/keyboard'

type Props = {
    payers: Member[]    // 支払う人（1人以上）。最後の人が端数を負担する
    initial?: Payment   // 編集する記録（新規ならなし）
    onSave: (payment: Payment) => void
}

export default function PaymentForm({ payers, initial, onSave }: Props) {
    const id = useId()
    const [amount, setAmount] = useState(initial ? String(initial.totalAmount) : '')
    const [memo, setMemo] = useState(initial?.memo ?? '')
    const [date, setDate] = useState(() => initial?.date ?? toLocalDateString(new Date()))
    const [error, setError] = useState('')

    const total = parseAmount(amount)
    const shares = total === null ? null : calculateShares(total, payers, payers[payers.length - 1].id)

    const handleSave = () => {
        if (total === null || !shares) {
            setError('金額は1円以上の整数で入力してください')
            return
        }
        if (!date) {
            setError('日付を入力してください')
            return
        }
        setError('')
        onSave({ id: initial?.id ?? uuidv4(), totalAmount: total, memo: memo.trim(), date, shares })
    }

    return (
        <form
            noValidate
            onKeyDown={blockComposingEnter}
            onSubmit={(e) => {
                e.preventDefault()
                handleSave()
            }}
            className="space-y-4"
        >
            <div>
                <label htmlFor={`${id}-amount`} className="label">合計金額</label>
                <div className="relative">
                    <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-white/70">¥</span>
                    <input
                        id={`${id}-amount`}
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        data-autofocus={initial ? undefined : true}
                        value={amount}
                        onChange={(e) => {
                            setAmount(e.target.value)
                            setError('')
                        }}
                        placeholder="0"
                        aria-invalid={error !== ''}
                        aria-describedby={error ? `${id}-error` : undefined}
                        className="field py-4 pl-11 text-3xl font-bold"
                    />
                </div>
            </div>

            <ul aria-label="支払う人" className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/20 px-4">
                {payers.map((payer, i) => (
                    <li key={payer.id} className="flex min-h-[44px] items-center justify-between gap-3 text-sm">
                        <span className="min-w-0 truncate font-medium">{payer.name}</span>
                        <span className="flex-shrink-0 text-white/80">
                            {payers.length > 1 && i === payers.length - 1 && '端数込み '}
                            <span className="font-semibold text-white">{shares ? yen(shares[i].amount) : '—'}</span>
                        </span>
                    </li>
                ))}
            </ul>

            <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0">
                    <label htmlFor={`${id}-memo`} className="label">メモ（任意）</label>
                    <input
                        id={`${id}-memo`}
                        type="text"
                        value={memo}
                        onChange={(e) => setMemo(e.target.value)}
                        placeholder="例: 1次会"
                        className="field"
                    />
                </div>
                <div className="min-w-0">
                    <label htmlFor={`${id}-date`} className="label">日付</label>
                    <input
                        id={`${id}-date`}
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="field min-h-[50px] appearance-none px-3 [color-scheme:dark]"
                    />
                </div>
            </div>

            {error && (
                <p id={`${id}-error`} role="alert" className="rounded-2xl border border-rose-300/40 bg-rose-500/20 px-4 py-3 text-sm text-rose-100">
                    {error}
                </p>
            )}

            <button type="submit" className="btn-primary w-full">
                {initial ? '保存する' : '記録する'}
            </button>
        </form>
    )
}
