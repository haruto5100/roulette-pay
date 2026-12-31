import { EventGroup, Member, Payment } from '@/types'

export function hasPaymentHistory(event: Pick<EventGroup, 'payments'>, memberId: string): boolean {
    return event.payments.some((p) => p.shares.some((s) => s.memberId === memberId))
}

// 同名のメンバーがいれば何もしない。非表示なら履歴ごと復帰させる。
export function addMember(event: EventGroup, member: Member): EventGroup {
    const sameName = event.members.filter((m) => m.name === member.name)
    if (sameName.some((m) => !m.archived)) return event

    const archived = sameName[0]
    return {
        ...event,
        members: archived
            ? event.members.map((m) => (m.id === archived.id ? { ...m, archived: false } : m))
            : [...event.members, member],
    }
}

// 支払い履歴があるメンバーは、記録が崩れないよう非表示にするだけにする
export function removeMember(event: EventGroup, memberId: string): EventGroup {
    return {
        ...event,
        members: hasPaymentHistory(event, memberId)
            ? event.members.map((m) => (m.id === memberId ? { ...m, archived: true } : m))
            : event.members.filter((m) => m.id !== memberId),
    }
}

// ルーレット中に別の画面で支払者が削除されていても、名前が残るように補う
export function addPayment(event: EventGroup, payment: Payment, payers: Member[]): EventGroup {
    const missing = payers.filter((p) => !event.members.some((m) => m.id === p.id))
    return {
        ...event,
        members: [...event.members, ...missing.map((m) => ({ ...m, archived: true }))],
        payments: [...event.payments, payment],
    }
}

export function removePayment(event: EventGroup, paymentId: string): EventGroup {
    return { ...event, payments: event.payments.filter((p) => p.id !== paymentId) }
}

// 金額・メモ・日付などを差し替える。並び順は変えない。
export function updatePayment(event: EventGroup, payment: Payment): EventGroup {
    return { ...event, payments: event.payments.map((p) => (p.id === payment.id ? payment : p)) }
}

// 外したメンバーとも重複させない（同名での復帰先が曖昧になるため）
export function isNameTaken(members: Member[], name: string, exceptId: string): boolean {
    return members.some((m) => m.id !== exceptId && m.name === name)
}

export function renameMember(event: EventGroup, memberId: string, name: string): EventGroup {
    if (isNameTaken(event.members, name, memberId)) return event
    return {
        ...event,
        members: event.members.map((m) => (m.id === memberId ? { ...m, name } : m)),
    }
}
