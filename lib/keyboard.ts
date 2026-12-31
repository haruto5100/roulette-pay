import type { KeyboardEvent } from 'react'

// 日本語変換を確定するためのEnterは除外する。
// Safariは確定時のkeydownでisComposingがfalseになるため、keyCode 229も見る。
export function isSubmitEnter(e: KeyboardEvent): boolean {
    return e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229
}
