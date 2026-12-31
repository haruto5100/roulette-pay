import { Member } from '@/types'

const FULL_TURN = Math.PI * 2

// 盤面は3時の位置から時計回りに並び、針は真上（3π/2）を指す。
// スライスはメンバー順に交互に並ぶ。
export function getWinnerIndex(
    rotation: number,
    memberCount: number,
    slicesPerMember: number
): number {
    const totalSlices = memberCount * slicesPerMember
    const normalized = ((rotation % FULL_TURN) + FULL_TURN) % FULL_TURN
    const pointerAngle = (Math.PI * 1.5 - normalized + FULL_TURN) % FULL_TURN
    const sliceIndex = Math.floor(pointerAngle / (FULL_TURN / totalSlices)) % totalSlices
    return sliceIndex % memberCount
}

// 当選者を確定する。全員が支払う場合、最後の1人は回すまでもなく決まる。
export function confirmPayer(
    members: Member[],
    selected: Member[],
    winner: Member,
    payerCount: number
): Member[] {
    const payers = [...selected, winner]
    const remaining = members.filter((m) => !payers.some((p) => p.id === m.id))
    return payers.length < payerCount && remaining.length === 1
        ? [...payers, remaining[0]]
        : payers
}
