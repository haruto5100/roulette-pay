'use client'

import { useEffect } from 'react'

export default function ServiceWorker() {
    useEffect(() => {
        if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
        const sw = navigator.serviceWorker

        // 統計は必要になるまで読み込まないため、オフライン用に裏で取得しておく
        const warmUp = () => {
            import('@/components/Statistics').catch(() => {})
        }
        if (sw.controller) warmUp()
        else sw.addEventListener('controllerchange', warmUp, { once: true })

        sw.register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD_ID}`).catch((error) => {
            console.warn('オフライン機能を有効にできませんでした', error)
        })
        return () => sw.removeEventListener('controllerchange', warmUp)
    }, [])

    return null
}
