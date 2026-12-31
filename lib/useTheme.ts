import { useSyncExternalStore } from 'react'
import { DEFAULT_THEME, ThemeId, currentTheme, subscribeTheme } from '@/lib/theme'

export function useTheme(): ThemeId {
    return useSyncExternalStore(subscribeTheme, currentTheme, () => DEFAULT_THEME)
}
