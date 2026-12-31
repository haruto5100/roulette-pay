'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Member, Payment } from '@/types'
import Loading from '@/components/Loading'
import PaymentForm from '@/components/PaymentForm'
import RouletteCanvas from '@/components/RouletteCanvas'
import AppHeader from '@/components/ui/AppHeader'
import Avatar from '@/components/ui/Avatar'
import { useFeedback } from '@/components/ui/Feedback'
import Icon from '@/components/ui/Icon'
import Sheet from '@/components/ui/Sheet'
import { memberColor } from '@/lib/colors'
import { addPayment } from '@/lib/event'
import { confirmPayer } from '@/lib/roulette'
import { eventPath } from '@/lib/routes'
import { RouletteSettings, SLICES, SPIN_SECONDS, loadSettings, saveSettings } from '@/lib/settings'
import { saveFailureMessage, updateEvent } from '@/lib/storage'
import { useStore } from '@/lib/useStore'

// 設定 → 回転 → 結果 →（人数分くり返す）→ 決定
type Phase = 'setup' | 'spinning' | 'result' | 'done'

export default function RoulettePage() {
    return (
        <Suspense fallback={<Loading />}>
            <Roulette />
        </Suspense>
    )
}

function Roulette() {
    const router = useRouter()
    const eventId = useSearchParams().get('id') ?? ''
    const store = useStore()
    const event = store?.events.find((e) => e.id === eventId)
    const { notify } = useFeedback()

    // 回し始めたら、別の画面で変更があっても参加者を固定する
    const [players, setPlayers] = useState<Member[] | null>(null)
    const allMembers = useMemo(() => players ?? event?.members ?? [], [players, event])
    const members = useMemo(() => allMembers.filter((m) => !m.archived), [allMembers])

    const [settings, setSettings] = useState(loadSettings)
    const [wantedCount, setWantedCount] = useState(1)
    const payerCount = Math.max(1, Math.min(wantedCount, members.length))

    const [phase, setPhase] = useState<Phase>('setup')
    const [skipped, setSkipped] = useState(false)
    const [payers, setPayers] = useState<Member[]>([])
    const [winner, setWinner] = useState<Member | null>(null)
    const [showForm, setShowForm] = useState(false)

    // 既に選ばれた人は、次の回から外す
    const candidates = useMemo(
        () => members.filter((m) => !payers.some((p) => p.id === m.id)),
        [members, payers]
    )
    const indexOf = (member: Member) => allMembers.findIndex((m) => m.id === member.id)
    const colors = useMemo(
        () => candidates.map((c) => memberColor(allMembers.findIndex((m) => m.id === c.id))),
        [candidates, allMembers]
    )

    const unavailable = store !== null && members.length < 2
    useEffect(() => {
        if (unavailable) router.replace(eventPath(eventId))
    }, [unavailable, eventId, router])

    if (members.length < 2) return <Loading />

    const changeSettings = (change: Partial<RouletteSettings>) => {
        const next = { ...settings, ...change }
        setSettings(next)
        saveSettings(next)
    }

    const spin = () => {
        setPlayers(allMembers)
        setWinner(null)
        setSkipped(false)
        setPhase('spinning')
    }

    const handleResult = (member: Member) => {
        setWinner(member)
        setPhase('result')
    }

    const nextPayers = winner ? confirmPayer(members, payers, winner, payerCount) : payers
    const isLast = nextPayers.length >= payerCount

    const handleConfirm = () => {
        setPayers(nextPayers)
        if (!isLast) {
            spin()
            return
        }
        setPhase('done')
        setShowForm(true) // 決まったら、そのまま金額の入力へ進む
    }

    const handleReset = () => {
        setPlayers(null)
        setPayers([])
        setWinner(null)
        setPhase('setup')
    }

    const handleSave = (payment: Payment) => {
        const result = updateEvent(eventId, (latest) => addPayment(latest, payment, payers))
        if (!result.ok) {
            notify(saveFailureMessage(result.reason), 'error')
            return
        }
        notify('記録しました')
        router.replace(eventPath(eventId))
    }

    return (
        <>
            <AppHeader
                title="ルーレット"
                subtitle={event?.name}
                back={{ href: eventPath(eventId), label: '会に戻る' }}
                action={
                    payerCount > 1 && (phase === 'spinning' || phase === 'result') ? (
                        <span className="flex-shrink-0 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-semibold">
                            {payers.length + 1}人目 / {payerCount}人
                        </span>
                    ) : undefined
                }
            />

            <main className="page space-y-5 pt-5">
                {phase !== 'done' && (
                    <RouletteCanvas
                        members={candidates}
                        colors={colors}
                        slicesPerMember={settings.slicesPerMember}
                        durationMs={settings.spinSeconds * 1000}
                        spinning={phase === 'spinning'}
                        skipped={skipped}
                        onResult={handleResult}
                    />
                )}

                {payers.length > 0 && phase !== 'done' && (
                    <ul aria-label="決まった人" className="flex flex-wrap justify-center gap-2">
                        {payers.map((p) => (
                            <li key={p.id} className="flex max-w-full items-center gap-2 rounded-full border border-white/20 bg-white/10 py-1 pl-1 pr-3 text-sm">
                                <Avatar name={p.name} index={indexOf(p)} small />
                                <span className="truncate">{p.name}</span>
                            </li>
                        ))}
                    </ul>
                )}

                {phase === 'setup' && (
                    <div className="glass animate-in space-y-4 rounded-[28px] p-5">
                        <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <h2 className="font-semibold">支払う人数</h2>
                                <p className="text-sm text-white/75">
                                    {payerCount === 1 ? '1人が全額を支払います' : `${payerCount}人で割り勘にします`}
                                </p>
                            </div>
                            <div className="flex flex-shrink-0 items-center gap-1">
                                <button
                                    aria-label="支払う人数を減らす"
                                    disabled={payerCount <= 1}
                                    onClick={() => setWantedCount(payerCount - 1)}
                                    className="btn-icon"
                                >
                                    <Icon name="minus" className="h-5 w-5" />
                                </button>
                                <output className="w-10 text-center text-2xl font-bold">{payerCount}</output>
                                <button
                                    aria-label="支払う人数を増やす"
                                    disabled={payerCount >= members.length}
                                    onClick={() => setWantedCount(payerCount + 1)}
                                    className="btn-icon"
                                >
                                    <Icon name="plus" className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        <div role="group" aria-labelledby="spin-time">
                            <h2 id="spin-time" className="label">回転時間</h2>
                            <div className="segments">
                                {SPIN_SECONDS.map((seconds) => (
                                    <button
                                        key={seconds}
                                        aria-pressed={settings.spinSeconds === seconds}
                                        onClick={() => changeSettings({ spinSeconds: seconds })}
                                        className="segment"
                                    >
                                        {seconds}秒
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div role="group" aria-labelledby="slices">
                            <h2 id="slices" className="label">盤面の細かさ（当たりやすさは同じ）</h2>
                            <div className="segments">
                                {SLICES.map((slices) => (
                                    <button
                                        key={slices}
                                        aria-label={`1人あたり${slices}区画`}
                                        aria-pressed={settings.slicesPerMember === slices}
                                        onClick={() => changeSettings({ slicesPerMember: slices })}
                                        className="segment"
                                    >
                                        ×{slices}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {phase === 'spinning' && (
                    <p role="status" className="text-center text-lg font-semibold">誰になるかな…</p>
                )}

                {phase === 'result' && winner && (
                    <div role="status" className="glass animate-in rounded-[28px] p-6 text-center">
                        <p className="text-sm text-white/80">
                            <span aria-hidden="true">🎉 </span>
                            {payerCount === 1 ? '支払うのは' : `${payers.length + 1}人目は`}
                        </p>
                        <p className="mt-1 break-words text-4xl font-bold">{winner.name}</p>
                    </div>
                )}

                {phase === 'done' && (
                    <div className="glass animate-in rounded-[28px] p-6 text-center">
                        <div aria-hidden="true" className="text-5xl">🎊</div>
                        <h2 className="mt-3 text-xl font-bold">
                            {payers.length === 1 ? '支払う人が決まりました' : `${payers.length}人で割り勘です`}
                        </h2>
                        <ul className="mt-4 space-y-2">
                            {payers.map((p, i) => (
                                <li key={p.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-3 text-left">
                                    <Avatar name={p.name} index={indexOf(p)} />
                                    <span className="min-w-0 flex-1 truncate font-semibold">{p.name}</span>
                                    {payers.length > 1 && i === payers.length - 1 && (
                                        <span className="text-xs text-white/75">端数を負担</span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </main>

            <div className="dock">
                <div className="flex gap-3">
                    {phase === 'setup' && (
                        <button onClick={spin} className="btn-primary min-h-[56px] flex-1 text-lg">
                            <Icon name="wheel" />
                            ルーレットを回す
                        </button>
                    )}
                    {phase === 'spinning' && (
                        <button onClick={() => setSkipped(true)} className="btn-glass min-h-[56px] flex-1 backdrop-blur-xl">
                            スキップして結果を見る
                        </button>
                    )}
                    {phase === 'result' && (
                        <>
                            <button onClick={spin} className="btn-glass min-h-[56px] flex-1 px-3 backdrop-blur-xl">
                                やり直す
                            </button>
                            <button onClick={handleConfirm} className="btn-primary min-h-[56px] flex-[1.4] px-3">
                                {isLast ? '決定して記録へ' : '決定して次の人へ'}
                            </button>
                        </>
                    )}
                    {phase === 'done' && (
                        <>
                            <button onClick={handleReset} className="btn-glass min-h-[56px] flex-1 px-3 backdrop-blur-xl">
                                最初から
                            </button>
                            <button onClick={() => setShowForm(true)} className="btn-primary min-h-[56px] flex-[1.4] px-3">
                                金額を記録する
                            </button>
                        </>
                    )}
                </div>
            </div>

            {showForm && (
                <Sheet title="支払いを記録" onClose={() => setShowForm(false)}>
                    <PaymentForm payers={payers} onSave={handleSave} />
                </Sheet>
            )}
        </>
    )
}
