import { useSyncExternalStore } from 'react'
import { StoreSnapshot, getSnapshot, subscribeEvents } from '@/lib/storage'

// 保存データを購読する。サーバー側と初回描画ではnull。
export function useStore(): StoreSnapshot | null {
    return useSyncExternalStore<StoreSnapshot | null>(subscribeEvents, getSnapshot, () => null)
}
