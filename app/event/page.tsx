'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { v4 as uuidv4 } from 'uuid'
import { EventGroup } from '@/types'
import Loading from '@/components/Loading'
import MemberList from '@/components/MemberList'
import NameSheet from '@/components/NameSheet'
import PaymentList from '@/components/PaymentList'
import Statistics from '@/components/Statistics'
import AppHeader from '@/components/ui/AppHeader'
import { useFeedback } from '@/components/ui/Feedback'
import Icon, { IconName } from '@/components/ui/Icon'
import { addMember, removeMember, removePayment, renameMember, updatePayment } from '@/lib/event'
import { yen } from '@/lib/format'
import { roulettePath } from '@/lib/routes'
import { deleteEvent, saveFailureMessage, updateEvent } from '@/lib/storage'
import { useStore } from '@/lib/useStore'

type TabType = 'payments' | 'members' | 'stats'

const TABS: { key: TabType; label: string; icon: IconName }[] = [
    { key: 'payments', label: '記録', icon: 'receipt' },
    { key: 'members', label: 'メンバー', icon: 'members' },
    { key: 'stats', label: 'ランキング', icon: 'ranking' },
]

export default function EventDetailPage() {
    return (
        <Suspense fallback={<Loading />}>
            <EventDetail />
        </Suspense>
    )
}

function EventDetail() {
    const router = useRouter()
    const eventId = useSearchParams().get('id') ?? ''
    const store = useStore()
    const event = store?.events.find((e) => e.id === eventId)
    const { notify, confirm } = useFeedback()
    const [selectedTab, setSelectedTab] = useState<TabType | null>(null)
    const [showSettings, setShowSettings] = useState(false)

    const missing = store !== null && !event
    useEffect(() => {
        if (missing) router.replace('/')
    }, [missing, router])

    if (!event) return <Loading />

    const activeCount = event.members.filter((m) => !m.archived).length
    const canSpin = activeCount >= 2
    const total = event.payments.reduce((sum, p) => sum + p.totalAmount, 0)
    // 選ぶまでは、次にすることがある画面を開いておく
    const tab = selectedTab ?? (event.payments.length > 0 ? 'payments' : 'members')

    const applyChange = (change: (latest: EventGroup) => EventGroup): boolean => {
        const result = updateEvent(eventId, change)
        if (!result.ok) notify(saveFailureMessage(result.reason), 'error')
        return result.ok
    }

    const handleSpin = () => {
        if (canSpin) {
            router.push(roulettePath(eventId))
            return
        }
        setSelectedTab('members')
        notify('メンバーを2人以上追加してください', 'error')
    }

    const handleRename = (name: string) => {
        if (applyChange((latest) => ({ ...latest, name }))) setShowSettings(false)
    }

    const handleDelete = async () => {
        const accepted = await confirm({
            title: `「${event.name}」を削除しますか？`,
            message: `メンバーと${event.payments.length}件の記録がすべて消え、元に戻せません。`,
            action: '削除する',
            danger: true,
        })
        if (!accepted) return
        const result = deleteEvent(eventId)
        if (!result.ok) {
            notify(saveFailureMessage(result.reason), 'error')
            return
        }
        notify('会を削除しました')
    }

    return (
        <>
            <AppHeader
                title={event.name}
                subtitle={`${activeCount}人・${event.payments.length}回・合計 ${yen(total)}`}
                back={{ href: '/', label: '会の一覧に戻る' }}
                action={
                    <button aria-label="会の設定" onClick={() => setShowSettings(true)} className="btn-icon">
                        <Icon name="more" className="h-5 w-5" />
                    </button>
                }
            />

            <main className="page pt-2">
                <div key={tab} id="event-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="animate-in">
                    {tab === 'payments' && (
                        <PaymentList
                            event={event}
                            onUpdate={(payment) => applyChange((latest) => updatePayment(latest, payment))}
                            onDelete={(id) => applyChange((latest) => removePayment(latest, id))}
                        />
                    )}
                    {tab === 'members' && (
                        <MemberList
                            event={event}
                            onAdd={(name) => applyChange((latest) => addMember(latest, { id: uuidv4(), name }))}
                            onRemove={(id) => applyChange((latest) => removeMember(latest, id))}
                            onRename={(id, name) => applyChange((latest) => renameMember(latest, id, name))}
                        />
                    )}
                    {tab === 'stats' && <Statistics event={event} />}
                </div>
            </main>

            <div className="dock">
                <div className="glass-strong flex items-center gap-1 rounded-[28px] p-2">
                    <div role="tablist" aria-label="表示の切り替え" className="flex flex-1">
                        {TABS.map(({ key, label, icon }) => (
                            <button
                                key={key}
                                id={`tab-${key}`}
                                role="tab"
                                aria-selected={tab === key}
                                aria-controls="event-panel"
                                onClick={() => setSelectedTab(key)}
                                className={`flex min-h-[52px] flex-auto flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-2xl px-1 text-[11px] font-medium transition ${tab === key ? 'bg-white/20 text-white' : 'text-white/75'}`}
                            >
                                <Icon name={icon} className="h-5 w-5" />
                                {label}
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={handleSpin}
                        className={`${canSpin ? 'btn-primary' : 'btn-glass'} min-h-[52px] flex-shrink-0 px-4 min-[360px]:px-5`}
                    >
                        <Icon name="wheel" />
                        回す
                    </button>
                </div>
            </div>

            {showSettings && (
                <NameSheet
                    title="会の設定"
                    label="会の名前"
                    initial={event.name}
                    submitLabel="保存する"
                    onSubmit={handleRename}
                    onClose={() => setShowSettings(false)}
                    danger={{ label: 'この会を削除', onClick: handleDelete }}
                />
            )}
        </>
    )
}
