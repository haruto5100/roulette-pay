export default function Loading() {
    return (
        <div role="status" aria-label="読み込み中" className="flex min-h-dvh items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
        </div>
    )
}
