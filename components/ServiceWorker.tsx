'use client'

import { useEffect } from 'react'

export default function ServiceWorker() {
    useEffect(() => {
        if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
        navigator.serviceWorker
            .register(`/sw.js?v=${process.env.NEXT_PUBLIC_BUILD_ID}`)
            .catch((error) => console.warn('オフライン機能を有効にできませんでした', error))
    }, [])

    return null
}
