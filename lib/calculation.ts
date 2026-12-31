import { Member, PaymentShare } from '@/types'

// 1円以上の整数だけを受け付ける（"1e5" や "100.9" は null）。
// 全角の数字と、3桁ごとのカンマは読み替える。
export function parseAmount(input: string): number | null {
    const text = input.normalize('NFKC').trim()
    if (!/^(\d+|\d{1,3}(,\d{3})+)$/.test(text)) return null
    const amount = Number(text.replaceAll(',', ''))
    return Number.isSafeInteger(amount) && amount > 0 ? amount : null
}

export function calculateShares(
    totalAmount: number,
    selectedMembers: Member[],
    lastStoppedMemberId: string
): PaymentShare[] {
    const count = selectedMembers.length

    if (count === 1) {
        return [
            {
                memberId: selectedMembers[0].id,
                amount: totalAmount,
            },
        ]
    }

    const baseAmount = Math.floor(totalAmount / count)
    const remainder = totalAmount % count

    return selectedMembers.map((member) => ({
        memberId: member.id,
        amount:
            member.id === lastStoppedMemberId ? baseAmount + remainder : baseAmount,
    }))
}
