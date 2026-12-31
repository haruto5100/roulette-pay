import { memberColor } from '@/lib/colors'

type Props = { name: string; index: number; small?: boolean }

// 色は名前の横で見分けやすくするための補助。indexは会のメンバー一覧での位置
export default function Avatar({ name, index, small = false }: Props) {
    return (
        <span
            aria-hidden="true"
            className={`inline-flex flex-shrink-0 items-center justify-center rounded-full border border-white/40 font-bold text-white [text-shadow:0_1px_2px_rgba(0,0,0,0.6)] ${small ? 'h-7 w-7 text-xs' : 'h-10 w-10 text-base'}`}
            style={{ backgroundColor: memberColor(index) }}
        >
            {Array.from(name)[0]}
        </span>
    )
}
