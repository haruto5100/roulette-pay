// 暗い背景で、色覚によらず隣どうしを見分けられることを確認した並び
const MEMBER_COLORS = [
    '#3987e5',
    '#d95926',
    '#199e70',
    '#c98500',
    '#d55181',
    '#008300',
    '#9085e9',
    '#e66767',
]

export function memberColor(index: number): string {
    return MEMBER_COLORS[index % MEMBER_COLORS.length]
}
