'use client'

import { useState } from 'react'
import { Member, Payment } from '@/types'
import { isSubmitEnter } from '@/lib/keyboard'
import EditableName from '@/components/EditableName'
import { hasPaymentHistory } from '@/lib/event'

type Props = {
    members: Member[]
    payments: Payment[]
    onAdd: (name: string) => boolean // 保存できたらtrue
    onRemove: (memberId: string) => void
    onRename: (memberId: string, name: string) => boolean // 保存できたらtrue
}

export default function MemberList({ members, payments, onAdd, onRemove, onRename }: Props) {
    const activeMembers = members.filter((m) => !m.archived)
    const [newName, setNewName] = useState('')

    const handleAdd = () => {
        const name = newName.trim()
        if (!name) return
        if (activeMembers.some((m) => m.name === name)) {
            alert('同じ名前のメンバーが既に存在します')
            return
        }
        if (onAdd(name)) setNewName('')
    }

    const handleRemove = (member: Member) => {
        const message = hasPaymentHistory({ payments }, member.id)
            ? `「${member.name}」をメンバーから外しますか？\n支払い履歴と統計は残ります。同じ名前で追加すると元に戻せます。`
            : `「${member.name}」を削除しますか？`
        if (confirm(message)) onRemove(member.id)
    }

    return (
        <div className="space-y-4">
            <h3 className="text-base font-semibold text-gray-300 flex items-center gap-2">
                <svg aria-hidden="true" className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                メンバー ({activeMembers.length}人)
            </h3>

            <div className="flex gap-2">
                <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => isSubmitEnter(e) && handleAdd()}
                    aria-label="追加するメンバーの名前"
                    placeholder="名前を入力"
                    className="flex-1 min-w-0 bg-gray-800/60 border border-gray-700/50 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 transition-all"
                />
                <button
                    onClick={handleAdd}
                    className="flex-shrink-0 bg-purple-600 hover:bg-purple-500 text-white px-5 py-3 rounded-xl font-medium transition-all duration-200 active:scale-95"
                >
                    追加
                </button>
            </div>

            <div className="space-y-2">
                {activeMembers.map((member) => (
                    <div
                        key={member.id}
                        className="flex items-center justify-between gap-2 bg-gray-800/40 border border-gray-700/30 rounded-xl px-4 py-3 group"
                    >
                        <EditableName
                            name={member.name}
                            label="メンバーの名前"
                            onSave={(name) => onRename(member.id, name)}
                        >
                            <span className="text-white font-medium truncate">{member.name}</span>
                        </EditableName>
                        <button
                            aria-label={`「${member.name}」を外す`}
                            onClick={() => handleRemove(member)}
                            className="text-gray-500 hover:text-red-400 transition-colors p-1"
                        >
                            <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                ))}
            </div>
        </div>
    )
}
