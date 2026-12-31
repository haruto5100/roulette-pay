import Link from 'next/link'
import { EventGroup } from '@/types'
import Avatar from '@/components/ui/Avatar'
import Icon from '@/components/ui/Icon'
import { formatDate, yen } from '@/lib/format'
import { eventPath } from '@/lib/routes'

const MAX_AVATARS = 5

export default function EventCard({ event }: { event: EventGroup }) {
    const total = event.payments.reduce((sum, p) => sum + p.totalAmount, 0)
    const members = event.members
        .map((member, index) => ({ member, index }))
        .filter(({ member }) => !member.archived)
    const lastDate = event.payments.map((p) => p.date).sort().at(-1)

    return (
        <Link
            href={eventPath(event.id)}
            className="glass animate-in block rounded-3xl p-5 transition active:scale-[0.98]"
        >
            <div className="flex items-center gap-3">
                <h2 className="min-w-0 flex-1 truncate text-lg font-bold">{event.name}</h2>
                <Icon name="next" className="h-5 w-5 text-white/60" />
            </div>
            <p className="mt-1 text-2xl font-bold">{yen(total)}</p>
            <div className="mt-4 flex items-center justify-between gap-3 text-sm text-white/75">
                <div className="flex items-center">
                    {members.slice(0, MAX_AVATARS).map(({ member, index }, i) => (
                        <span key={member.id} className={i > 0 ? '-ml-1.5' : ''}>
                            <Avatar name={member.name} index={index} small />
                        </span>
                    ))}
                    <span className={members.length > 0 ? 'ml-2' : ''}>
                        {members.length > 0 ? `${members.length}人` : 'メンバー未登録'}
                    </span>
                </div>
                <span className="truncate">
                    {lastDate ? `${event.payments.length}回・${formatDate(lastDate)}` : 'まだ記録なし'}
                </span>
            </div>
        </Link>
    )
}
