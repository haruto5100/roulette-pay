// 端末のタイムゾーンでの日付を YYYY-MM-DD で返す（toISOStringはUTCになるため使わない）
export function toLocalDateString(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${day}`
}
