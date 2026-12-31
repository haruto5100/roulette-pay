const PATHS = {
    back: 'M15 19l-7-7 7-7',
    next: 'M9 5l7 7-7 7',
    close: 'M6 18L18 6M6 6l12 12',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    more: 'M5 12h.01M12 12h.01M19 12h.01',
    trash: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16',
    receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6',
    members: 'M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3 3 0 100-6 3 3 0 000 6M21 19v-1a4 4 0 00-3-3.87M15.5 4.13a3 3 0 010 5.74',
    ranking: 'M5 20v-7M12 20V5M19 20v-10',
    wheel: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 14a2 2 0 100-4 2 2 0 000 4zM12 3v7M12 14v7M3 12h7M14 12h7',
    settings: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 10a3 3 0 100-6 3 3 0 000 6zM8 20a3 3 0 100-6 3 3 0 000 6z',
}

export type IconName = keyof typeof PATHS

export default function Icon({ name, className = 'h-6 w-6' }: { name: IconName; className?: string }) {
    return (
        <svg
            aria-hidden="true"
            className={`flex-shrink-0 ${className}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={name === 'more' ? 3 : 2}
            strokeLinecap="round"
            strokeLinejoin="round"
            viewBox="0 0 24 24"
        >
            <path d={PATHS[name]} />
        </svg>
    )
}
