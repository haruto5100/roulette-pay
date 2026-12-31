'use client'

import { Suspense, useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useRouter, useSearchParams } from 'next/navigation'
import { EventGroup } from '@/types'
import { addMember, isNameTaken, removeMember, removePayment, renameMember, updatePayment } from '@/lib/event'
import { roulettePath } from '@/lib/routes'
import { saveFailureMessage, updateEvent } from '@/lib/storage'
import { useStore } from '@/lib/useStore'
import { v4 as uuidv4 } from 'uuid'
import MemberList from '@/components/MemberList'
import PaymentList from '@/components/PaymentList'
import EditableName from '@/components/EditableName'
import Loading from '@/components/Loading'
import Link from 'next/link'

// グラフのライブラリが大きいため、統計を開くまで読み込まない
const Statistics = dynamic(() => import('@/components/Statistics'), {
    ssr: false,
    loading: () => <p role="status" className="text-center py-8 text-gray-400">読み込み中...</p>,
})

type TabType = 'members' | 'payments' | 'stats'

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
    const [activeTab, setActiveTab] = useState<TabType>('members')

    const missing = store !== null && !event
    useEffect(() => {
        if (missing) router.replace('/')
    }, [missing, router])

    const applyChange = (change: (latest: EventGroup) => EventGroup): boolean => {
        const result = updateEvent(eventId, change)
        if (!result.ok) {
            alert(saveFailureMessage(result.reason))
            return false
        }
        return true
    }

    const handleAddMember = (name: string) =>
        applyChange((latest) => addMember(latest, { id: uuidv4(), name }))

    const handleRemoveMember = (memberId: string) => {
        applyChange((latest) => removeMember(latest, memberId))
    }

    const handleRenameMember = (memberId: string, name: string) => {
        if (event && isNameTaken(event.members, name, memberId)) {
            alert('同じ名前のメンバー（外した人を含む）が既に存在します')
            return false
        }
        return applyChange((latest) => renameMember(latest, memberId, name))
    }

    const handleRenameEvent = (name: string) => applyChange((latest) => ({ ...latest, name }))

    const handleUpdatePayment = (payment: EventGroup['payments'][number]) =>
        applyChange((latest) => updatePayment(latest, payment))

    const handleDeletePayment = (paymentId: string) => {
        applyChange((latest) => removePayment(latest, paymentId))
    }

    if (!event) return <Loading />

    const activeMemberCount = event.members.filter((m) => !m.archived).length

    const tabs: { key: TabType; label: string; icon: string }[] = [
        { key: 'members', label: 'メンバー', icon: '👥' },
        { key: 'payments', label: '支払い', icon: '💰' },
        { key: 'stats', label: '統計', icon: '📊' },
    ]

    return (
        <div className="min-h-screen bg-gray-950">
            {/* Header */}
            <div className="sticky top-0 z-40 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50">
                <div className="max-w-lg mx-auto px-4 py-4">
                    <div className="flex items-center gap-3 mb-3">
                        <Link
                            href="/"
                            aria-label="会の一覧に戻る"
                            className="text-gray-400 hover:text-white transition-colors p-1"
                        >
                            <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </Link>
                        <div className="flex-1 min-w-0">
                            <EditableName name={event.name} label="会の名前" onSave={handleRenameEvent}>
                                <h1 className="text-lg font-bold text-white truncate">{event.name}</h1>
                            </EditableName>
                            <p className="text-xs text-gray-500">
                                {activeMemberCount}人 · {event.payments.length}回の支払い
                            </p>
                        </div>
                        {activeMemberCount >= 2 && (
                            <Link
                                href={roulettePath(eventId)}
                                className="flex-shrink-0 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 active:scale-95 shadow-lg shadow-purple-500/25 flex items-center gap-1.5"
                            >
                                🎰 ルーレット
                            </Link>
                        )}
                    </div>

                    {/* Tabs */}
                    <div role="tablist" className="flex gap-1 bg-gray-800/50 rounded-xl p-1">
                        {tabs.map((tab) => (
                            <button
                                key={tab.key}
                                role="tab"
                                aria-selected={activeTab === tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab.key
                                    ? 'bg-gray-700 text-white shadow-sm'
                                    : 'text-gray-500 hover:text-gray-300'
                                    }`}
                            >
                                <span className="mr-1">{tab.icon}</span>
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-lg mx-auto px-4 py-6">
                {activeTab === 'members' && (
                    <MemberList
                        members={event.members}
                        payments={event.payments}
                        onAdd={handleAddMember}
                        onRemove={handleRemoveMember}
                        onRename={handleRenameMember}
                    />
                )}
                {activeTab === 'payments' && (
                    <PaymentList
                        payments={event.payments}
                        members={event.members}
                        onUpdate={handleUpdatePayment}
                        onDelete={handleDeletePayment}
                    />
                )}
                {activeTab === 'stats' && (
                    <Statistics
                        payments={event.payments}
                        members={event.members}
                    />
                )}
            </div>
        </div>
    )
}
