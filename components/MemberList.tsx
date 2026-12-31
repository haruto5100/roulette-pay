'use client'

import { useState } from 'react'
import { EventGroup, Member } from '@/types'
import NameSheet from '@/components/NameSheet'
import Avatar from '@/components/ui/Avatar'
import { useFeedback } from '@/components/ui/Feedback'
import Icon from '@/components/ui/Icon'
import { hasPaymentHistory, isNameTaken } from '@/lib/event'
import { yen } from '@/lib/format'
import { blockComposingEnter } from '@/lib/keyboard'
import { memberStats } from '@/lib/stats'

type Props = {
    event: EventGroup
    // どれも、保存できたらtrueを返す
    onAdd: (name: string) => boolean
    onRemove: (memberId: string) => boolean
    onRename: (memberId: string, name: string) => boolean
}

export default function MemberList({ event, onAdd, onRemove, onRename }: Props) {
    const { notify, confirm } = useFeedback()
    const [newName, setNewName] = useState('')
    const [editing, setEditing] = useState<Member | null>(null)
    const stats = memberStats(event).filter((s) => !s.member.archived)

    const handleAdd = () => {
        const name = newName.trim()
        if (!name) return
        if (stats.some((s) => s.member.name === name)) {
            notify('同じ名前のメンバーがいます', 'error')
            return
        }
        if (onAdd(name)) setNewName('')
    }

    const handleRename = (name: string) => {
        if (!editing) return
        if (isNameTaken(event.members, name, editing.id)) {
            notify('同じ名前のメンバー（外した人を含む）がいます', 'error')
            return
        }
        if (name === editing.name || onRename(editing.id, name)) setEditing(null)
    }

    const handleRemove = async () => {
        if (!editing) return
        const accepted = await confirm({
            title: `「${editing.name}」を外しますか？`,
            message: hasPaymentHistory(event, editing.id)
                ? '支払い履歴とランキングは残ります。同じ名前で追加すると元に戻せます。'
                : 'まだ支払いの記録がないため、完全に削除されます。',
            action: '外す',
            danger: true,
        })
        if (accepted && onRemove(editing.id)) setEditing(null)
    }

    return (
        <div className="space-y-4">
            <form
                onKeyDown={blockComposingEnter}
                onSubmit={(e) => {
                    e.preventDefault()
                    handleAdd()
                }}
                className="glass flex gap-2 rounded-3xl p-3"
            >
                <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    aria-label="追加するメンバーの名前"
                    placeholder="名前を入力して追加"
                    enterKeyHint="done"
                    autoComplete="off"
                    className="field flex-1"
                />
                <button type="submit" disabled={!newName.trim()} className="btn-primary flex-shrink-0">
                    追加
                </button>
            </form>

            {stats.length < 2 && (
                <p className="px-2 text-center text-sm text-white/80">
                    {stats.length === 0 ? 'まず、参加する人を2人以上追加しましょう' : 'あと1人追加すると、ルーレットを回せます'}
                </p>
            )}

            {stats.length > 0 && (
                <ul className="glass divide-y divide-white/10 overflow-hidden rounded-3xl">
                    {stats.map(({ member, index, total }) => (
                        <li key={member.id}>
                            <button
                                aria-label={`「${member.name}」を編集`}
                                onClick={() => setEditing(member)}
                                className="flex min-h-[64px] w-full items-center gap-3 px-4 text-left transition hover:bg-white/5 active:bg-white/10"
                            >
                                <Avatar name={member.name} index={index} />
                                <span className="min-w-0 flex-1 truncate font-medium">{member.name}</span>
                                <span className="text-sm text-white/75">{yen(total)}</span>
                                <Icon name="next" className="h-4 w-4 text-white/60" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {editing && (
                <NameSheet
                    title="メンバーの編集"
                    label="名前"
                    initial={editing.name}
                    submitLabel="保存する"
                    onSubmit={handleRename}
                    onClose={() => setEditing(null)}
                    danger={{ label: 'この会から外す', onClick: handleRemove }}
                />
            )}
        </div>
    )
}
