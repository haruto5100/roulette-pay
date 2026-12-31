'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { v4 as uuidv4 } from 'uuid'
import BackupNotice from '@/components/BackupNotice'
import DataManagement from '@/components/DataManagement'
import EventCard from '@/components/EventCard'
import Loading from '@/components/Loading'
import NameSheet from '@/components/NameSheet'
import ThemePicker from '@/components/ThemePicker'
import AppHeader from '@/components/ui/AppHeader'
import { useFeedback } from '@/components/ui/Feedback'
import Icon from '@/components/ui/Icon'
import Sheet from '@/components/ui/Sheet'
import { eventPath } from '@/lib/routes'
import { addEvent, deleteBackups, saveFailureMessage } from '@/lib/storage'
import { useStore } from '@/lib/useStore'

export default function HomePage() {
  const router = useRouter()
  const store = useStore()
  const { notify, confirm } = useFeedback()
  const [sheet, setSheet] = useState<'create' | 'settings' | null>(null)
  const closeSheet = () => setSheet(null)

  if (!store) return <Loading />
  const { events, backups } = store

  const handleCreate = (name: string) => {
    const id = uuidv4()
    const result = addEvent({ id, name, members: [], payments: [] })
    if (!result.ok) {
      notify(saveFailureMessage(result.reason), 'error')
      return
    }
    closeSheet()
    router.push(eventPath(id)) // 続けてメンバーを登録できるようにする
  }

  const handleDeleteBackups = async () => {
    const accepted = await confirm({
      title: '退避データを削除しますか？',
      message: '完全に削除され、元に戻せません。',
      action: '削除する',
      danger: true,
    })
    if (accepted) deleteBackups(backups)
  }

  return (
    <>
      <AppHeader
        title="Roulette Pay"
        subtitle="ルーレットで支払いを決定"
        action={
          <button aria-label="設定" onClick={() => setSheet('settings')} className="btn-icon">
            <Icon name="settings" className="h-5 w-5" />
          </button>
        }
      />

      <main className="page space-y-4 pt-2">
        {backups.length > 0 && <BackupNotice backups={backups} onDelete={handleDeleteBackups} />}

        {events.length === 0 ? (
          <div className="glass animate-in mt-6 rounded-[28px] px-6 py-10 text-center">
            <div aria-hidden="true" className="text-6xl">🎰</div>
            <h2 className="mt-4 text-xl font-bold">今日の支払いは、誰？</h2>
            <ol className="mx-auto mt-5 w-fit space-y-2 text-left text-sm text-white/80">
              <li>1. 会をつくる</li>
              <li>2. メンバーを登録する</li>
              <li>3. ルーレットを回して記録する</li>
            </ol>
          </div>
        ) : (
          [...events].reverse().map((event) => <EventCard key={event.id} event={event} />)
        )}
      </main>

      <div className="dock">
        <button onClick={() => setSheet('create')} className="btn-primary min-h-[56px] w-full text-lg">
          <Icon name="plus" />
          新しい会をつくる
        </button>
      </div>

      {sheet === 'create' && (
        <NameSheet
          title="新しい会"
          label="会の名前"
          placeholder="例: 忘年会"
          submitLabel="つくる"
          onSubmit={handleCreate}
          onClose={closeSheet}
        />
      )}
      {sheet === 'settings' && (
        <Sheet title="設定" onClose={closeSheet}>
          <ThemePicker />
          <hr className="my-6 border-white/15" />
          <DataManagement events={events} onDone={closeSheet} />
        </Sheet>
      )}
    </>
  )
}
