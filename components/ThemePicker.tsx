'use client'

import { THEMES, selectTheme } from '@/lib/theme'
import { useTheme } from '@/lib/useTheme'

export default function ThemePicker() {
    const current = useTheme()

    return (
        <fieldset>
            <legend className="label">配色</legend>
            <div className="grid grid-cols-3 gap-3">
                {THEMES.map(({ id, label }) => (
                    <label key={id} className="cursor-pointer text-center text-sm">
                        <input
                            type="radio"
                            name="theme"
                            value={id}
                            checked={current === id}
                            onChange={() => selectTheme(id)}
                            className="peer sr-only"
                        />
                        {/* data-themeを付けた要素は、その配色の変数を持つ */}
                        <span
                            data-theme={id}
                            aria-hidden="true"
                            className="theme-swatch flex h-20 items-end justify-center rounded-2xl border-2 border-white/20 p-2 transition peer-checked:border-white peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white"
                        >
                            <span className="btn-primary min-h-0 h-6 w-full rounded-lg px-0 text-xs">
                                {current === id && '✓'}
                            </span>
                        </span>
                        <span className={`mt-1.5 block ${current === id ? 'font-bold' : 'text-white/80'}`}>{label}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    )
}
