'use client'

import { useEffect } from 'react'
import { syncBrowserColor } from '@/lib/theme'

// 保存された配色で開いたときに、ブラウザ側の色もそろえる
export default function ThemeSync() {
    useEffect(syncBrowserColor, [])
    return null
}
