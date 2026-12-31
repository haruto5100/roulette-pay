import type { KeyboardEvent } from 'react'

// 日本語変換を確定するためのEnterで、フォームが送信されないようにする。
// Safariは確定時のkeydownでisComposingがfalseになるため、keyCode 229も見る。
export function blockComposingEnter(e: KeyboardEvent): void {
    if (e.key === 'Enter' && (e.nativeEvent.isComposing || e.keyCode === 229)) e.preventDefault()
}
