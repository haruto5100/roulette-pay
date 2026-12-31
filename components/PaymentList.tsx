'use client'

import { useState } from 'react'
import { EventGroup, Payment } from '@/types'
import PaymentForm from '@/components/PaymentForm'
import { useFeedback } from '@/components/ui/Feedback'
import Icon from '@/components/ui/Icon'
import Sheet from '@/components/ui/Sheet'
import { formatDate, yen } from '@/lib/format'

type Props = {
    event: EventGroup
    // どちらも、保存できたらtrueを返す
    onUpdate: (payment: Payment) => boolean
    onDelete: (paymentId: string) => boolean
}

export default function PaymentList({ event, onUpdate, onDelete }: Props) {
    const { notify, confirm } = useFeedback()
    const [editing, setEditing] = useState<Payment | null>(null)
    const { payments } = event

    const memberName = (id: string) => event.members.find((m) => m.id === id)?.name ?? '不明'

    const handleDelete = async (payment: Payment) => {
        const accepted = await confirm({
            title: 'この記録を削除しますか？',
            message: `${payment.memo || 'メモなし'}（${yen(payment.totalAmount)}）\n元に戻せません。`,
            action: '削除する',
            danger: true,
        })
        if (accepted && onDelete(payment.id)) {
            setEditing(null)
            notify('記録を削除しました')
        }
    }

    if (payments.length === 0) {
        return (
            <div className="glass rounded-[28px] px-6 py-10 text-center">
                <Icon name="receipt" className="mx-auto h-10 w-10 text-white/60" />
                <p className="mt-3 font-medium">まだ支払いの記録がありません</p>
                <p className="mt-1 text-sm text-white/75">下の「回す」から、支払う人を決めましょう</p>
            </div>
        )
    }

    return (
        <>
            <ul className="space-y-3">
                {[...payments].reverse().map((payment) => (
                    <li key={payment.id}>
                        <button
                            aria-label={`${payment.memo || 'メモなし'} ${yen(payment.totalAmount)} を編集`}
                            onClick={() => setEditing(payment)}
                            className="glass w-full rounded-3xl p-4 text-left transition active:scale-[0.98]"
                        >
                            <span className="flex items-start justify-between gap-3">
                                <span className="min-w-0">
                                    <span className="block truncate font-semibold">{payment.memo || 'メモなし'}</span>
                                    <span className="block text-xs text-white/70">{formatDate(payment.date)}</span>
                                </span>
                                <span className="flex-shrink-0 text-xl font-bold">{yen(payment.totalAmount)}</span>
                            </span>
                            <span className="mt-3 flex flex-wrap gap-2">
                                {payment.shares.map((share) => (
                                    <span
                                        key={share.memberId}
                                        className="max-w-full truncate rounded-full border border-white/15 bg-black/20 px-3 py-1 text-xs"
                                    >
                                        {memberName(share.memberId)}
                                        {payment.shares.length > 1 && ` ${yen(share.amount)}`}
                                    </span>
                                ))}
                            </span>
                        </button>
                    </li>
                ))}
            </ul>

            {editing && (
                <Sheet title="記録の編集" onClose={() => setEditing(null)}>
                    {editing.shares.length > 0 && (
                        <PaymentForm
                            initial={editing}
                            // 保存順の最後が、最後に当選して端数を負担した人
                            payers={editing.shares.map((s) => ({ id: s.memberId, name: memberName(s.memberId) }))}
                            onSave={(updated) => {
                                if (!onUpdate(updated)) return
                                setEditing(null)
                                notify('保存しました')
                            }}
                        />
                    )}
                    <button onClick={() => handleDelete(editing)} className="btn-danger mt-3 w-full">
                        <Icon name="trash" className="h-5 w-5" />
                        この記録を削除
                    </button>
                </Sheet>
            )}
        </>
    )
}
