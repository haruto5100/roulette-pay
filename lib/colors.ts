const MEMBER_COLORS = [
    '#8b5cf6',
    '#06b6d4',
    '#f59e0b',
    '#ef4444',
    '#10b981',
    '#ec4899',
    '#6366f1',
    '#f97316',
    '#14b8a6',
    '#a855f7',
]

export function memberColor(index: number): string {
    return MEMBER_COLORS[index % MEMBER_COLORS.length]
}
