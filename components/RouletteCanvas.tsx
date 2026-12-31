'use client'

import { useCallback, useEffect, useRef } from 'react'
import { Member } from '@/types'
import { getWinnerIndex } from '@/lib/roulette'

type Props = {
    members: Member[]
    colors: string[]          // membersと同じ並びの色
    slicesPerMember: number   // 1人あたりの分割数
    durationMs: number        // 回転にかける時間
    spinning: boolean
    skipped: boolean          // trueになったら、すぐに止める
    onResult: (member: Member) => void
}

const GAP_COLOR = 'rgba(0, 0, 0, 0.6)'

// 幅に収まらない名前は、末尾を…で省略する
function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
    if (ctx.measureText(text).width <= maxWidth) return text
    const chars = Array.from(text)
    while (chars.length > 1 && ctx.measureText(`${chars.join('')}…`).width > maxWidth) chars.pop()
    return `${chars.join('')}…`
}

export default function RouletteCanvas({
    members,
    colors,
    slicesPerMember,
    durationMs,
    spinning,
    skipped,
    onResult,
}: Props) {
    const frameRef = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const rotationRef = useRef(0)
    const skipRef = useRef(false)

    useEffect(() => {
        skipRef.current = skipped
    }, [skipped])

    const draw = useCallback(
        (rotation: number) => {
            const canvas = canvasRef.current
            const ctx = canvas?.getContext('2d')
            if (!canvas || !ctx) return

            const size = canvas.clientWidth
            const dpr = window.devicePixelRatio || 1
            const pixelSize = Math.round(size * dpr)
            // サイズの再設定は重いので、変わったときだけ行う
            if (canvas.width !== pixelSize) {
                canvas.width = pixelSize
                canvas.height = pixelSize
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, size, size)

            const center = size / 2
            const totalSlices = members.length * slicesPerMember
            const sliceAngle = (Math.PI * 2) / totalSlices
            // 細い区画では文字が重ならない大きさにする
            const fontSize = Math.max(9, Math.min(17, center * 0.7 * sliceAngle * 0.8))

            for (let i = 0; i < totalSlices; i++) {
                // メンバー順に交互に並べる
                const memberIndex = i % members.length
                const startAngle = i * sliceAngle + rotation

                ctx.beginPath()
                ctx.moveTo(center, center)
                ctx.arc(center, center, center, startAngle, startAngle + sliceAngle)
                ctx.closePath()
                ctx.fillStyle = colors[memberIndex]
                ctx.fill()
                ctx.strokeStyle = GAP_COLOR
                ctx.lineWidth = 2
                ctx.stroke()

                ctx.save()
                ctx.translate(center, center)
                ctx.rotate(startAngle + sliceAngle / 2)
                ctx.textAlign = 'right'
                ctx.textBaseline = 'middle'
                ctx.font = `bold ${fontSize}px sans-serif`
                ctx.lineWidth = 3
                ctx.lineJoin = 'round'
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)'
                ctx.fillStyle = '#fff'
                const label = fitText(ctx, members[memberIndex].name, center * 0.62)
                ctx.strokeText(label, center * 0.9, 0)
                ctx.fillText(label, center * 0.9, 0)
                ctx.restore()
            }

            // ガラスの映り込み。盤面と一緒には回さない
            const shine = ctx.createLinearGradient(0, 0, size * 0.6, size)
            shine.addColorStop(0, 'rgba(255, 255, 255, 0.32)')
            shine.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)')
            shine.addColorStop(1, 'rgba(0, 0, 0, 0.14)')
            ctx.beginPath()
            ctx.arc(center, center, center, 0, Math.PI * 2)
            ctx.fillStyle = shine
            ctx.fill()
        },
        [members, colors, slicesPerMember]
    )

    // 初回と、画面サイズや表示内容が変わったときの描画
    useEffect(() => {
        const observer = new ResizeObserver(() => draw(rotationRef.current))
        draw(rotationRef.current)
        if (frameRef.current) observer.observe(frameRef.current)
        return () => observer.disconnect()
    }, [draw])

    useEffect(() => {
        if (!spinning) return

        // 6回転ぶんの幅で一様に選ぶため、どの位置にも等しい確率で止まる
        const totalRotation = Math.PI * 16 + Math.random() * Math.PI * 12 // 8〜14回転
        const baseRotation = rotationRef.current
        const startTime = performance.now()
        let frame = 0

        const animate = (now: number) => {
            const progress = skipRef.current
                ? 1
                : Math.min(Math.max((now - startTime) / durationMs, 0), 1)

            // 終わりに近づくほどゆっくりにする
            const eased = 1 - Math.pow(1 - progress, 5)
            rotationRef.current = baseRotation + totalRotation * eased
            draw(rotationRef.current)

            if (progress < 1) {
                frame = requestAnimationFrame(animate)
            } else {
                onResult(members[getWinnerIndex(rotationRef.current, members.length, slicesPerMember)])
            }
        }

        frame = requestAnimationFrame(animate)
        return () => cancelAnimationFrame(frame)
        // 回転中に条件が変わっても、始めたときの内容で最後まで回す
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [spinning])

    return (
        <div
            ref={frameRef}
            className="glass relative mx-auto aspect-square w-[min(100%,21rem,46dvh)] rounded-full p-3"
        >
            <canvas
                ref={canvasRef}
                role="img"
                aria-label={`${members.map((m) => m.name).join('、')}のルーレット`}
                className="h-full w-full rounded-full"
            />
            {/* 中心の軸 */}
            <div
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/70 bg-gradient-to-br from-white to-[color:var(--accent)] shadow-lg"
            />
            {/* 当たりを示す針 */}
            <svg
                aria-hidden="true"
                viewBox="0 -2 32 42"
                className="absolute -top-3 left-1/2 h-11 w-9 -translate-x-1/2 drop-shadow-[0_3px_5px_rgba(0,0,0,0.5)]"
            >
                <path d="M16 38L5 17a12.5 12.5 0 1122 0z" fill="#fff" />
                <circle cx="16" cy="12" r="5" fill="var(--primary-from)" />
            </svg>
        </div>
    )
}
