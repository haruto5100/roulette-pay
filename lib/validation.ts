import { EventGroup } from '@/types'

function isRecord(v: unknown): v is Record<string, unknown> {
    return typeof v === 'object' && v !== null
}

function isMember(v: unknown): boolean {
    return isRecord(v) && typeof v.id === 'string' && typeof v.name === 'string'
}

function isPayment(v: unknown): boolean {
    return (
        isRecord(v) &&
        typeof v.id === 'string' &&
        typeof v.totalAmount === 'number' &&
        typeof v.memo === 'string' &&
        typeof v.date === 'string' &&
        Array.isArray(v.shares) &&
        v.shares.every(
            (s) => isRecord(s) && typeof s.memberId === 'string' && typeof s.amount === 'number'
        )
    )
}

export function isEventGroup(v: unknown): v is EventGroup {
    return (
        isRecord(v) &&
        typeof v.id === 'string' &&
        typeof v.name === 'string' &&
        Array.isArray(v.members) &&
        v.members.every(isMember) &&
        Array.isArray(v.payments) &&
        v.payments.every(isPayment)
    )
}
