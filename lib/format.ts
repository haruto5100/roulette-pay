const WEEKDAYS = '日月火水木金土'

export const yen = (amount: number) => `¥${amount.toLocaleString('ja-JP')}`

// "2026-12-31" → "2026/12/31(木)"。形式が違えばそのまま返す
export function formatDate(date: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
    if (!match) return date
    const [, y, m, d] = match
    const weekday = WEEKDAYS[new Date(Number(y), Number(m) - 1, Number(d)).getDay()]
    return `${y}/${Number(m)}/${Number(d)}(${weekday})`
}
