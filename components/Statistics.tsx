'use client'

import { useState } from 'react'
import { EventGroup } from '@/types'
import Avatar from '@/components/ui/Avatar'
import Icon from '@/components/ui/Icon'
import { yen } from '@/lib/format'
import { StatKey, memberStats, rankStats } from '@/lib/stats'

const VIEWS: { key: StatKey; label: string }[] = [
    { key: 'total', label: '支払った金額' },
    { key: 'count', label: '支払った回数' },
]
const MEDALS = ['🥇', '🥈', '🥉']

export default function Statistics({ event }: { event: EventGroup }) {
    const [view, setView] = useState<StatKey>('total')

    if (event.payments.length === 0) {
        return (
            <div className="glass rounded-[28px] px-6 py-10 text-center">
                <Icon name="ranking" className="mx-auto h-10 w-10 text-white/60" />
                <p className="mt-3 font-medium">記録すると、ランキングが表示されます</p>
            </div>
        )
    }

    const ranking = rankStats(memberStats(event), view)
    const max = Math.max(1, ...ranking.map((r) => r[view]))
    const format = (r: { total: number; count: number }, key: StatKey) =>
        key === 'total' ? yen(r.total) : `${r.count}回`

    return (
        <div className="space-y-4">
            <div role="group" aria-label="並べ方" className="segments">
                {VIEWS.map(({ key, label }) => (
                    <button key={key} aria-pressed={view === key} onClick={() => setView(key)} className="segment">
                        {label}
                    </button>
                ))}
            </div>

            <ol className="glass divide-y divide-white/10 rounded-3xl px-4">
                {ranking.map((row) => (
                    <li key={row.member.id} className="flex items-center gap-3 py-4">
                        <span className="w-7 flex-shrink-0 text-center text-sm font-bold text-white/80">
                            {row[view] > 0 && row.rank <= MEDALS.length ? (
                                <span role="img" aria-label={`${row.rank}位`} className="text-2xl">
                                    {MEDALS[row.rank - 1]}
                                </span>
                            ) : (
                                row.rank
                            )}
                        </span>
                        <Avatar name={row.member.name} index={row.index} />
                        <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                                <span className="truncate font-medium">{row.member.name}</span>
                                <span className="flex-shrink-0 font-bold">{format(row, view)}</span>
                            </div>
                            <div className="mt-1.5 flex items-center gap-3">
                                <div aria-hidden="true" className="h-2 flex-1 rounded-r bg-white/10">
                                    <div
                                        className="h-full rounded-r bg-[color:var(--accent)] transition-[width] duration-300"
                                        style={{ width: `${(row[view] / max) * 100}%` }}
                                    />
                                </div>
                                <span className="flex-shrink-0 text-xs text-white/70">
                                    {format(row, view === 'total' ? 'count' : 'total')}
                                </span>
                            </div>
                        </div>
                    </li>
                ))}
            </ol>
        </div>
    )
}
