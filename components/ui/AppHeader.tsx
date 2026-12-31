import Link from 'next/link'
import Icon from '@/components/ui/Icon'

type Props = {
    title: string
    subtitle?: string
    back?: { href: string; label: string }
    action?: React.ReactNode
}

export default function AppHeader({ title, subtitle, back, action }: Props) {
    return (
        <header
            className="sticky top-0 z-20 mx-auto max-w-lg px-4 pb-3"
            style={{ paddingTop: 'calc(0.75rem + var(--safe-top))' }}
        >
            <div className="glass-strong flex min-h-[60px] items-center gap-3 rounded-3xl p-2">
                {back && (
                    <Link href={back.href} aria-label={back.label} className="btn-icon">
                        <Icon name="back" className="h-5 w-5" />
                    </Link>
                )}
                <div className={`min-w-0 flex-1 ${back ? '' : 'pl-3'}`}>
                    <h1 className="truncate text-lg font-bold leading-tight">{title}</h1>
                    {subtitle && <p className="truncate text-xs text-white/70">{subtitle}</p>}
                </div>
                {action}
            </div>
        </header>
    )
}
