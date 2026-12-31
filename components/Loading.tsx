export default function Loading() {
    return (
        <div role="status" aria-label="読み込み中" className="min-h-screen bg-gray-950 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
    )
}
