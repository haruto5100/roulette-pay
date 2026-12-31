'use client'

import { useRef, useEffect, useCallback } from 'react'
import { Member } from '@/types'
import { memberColor } from '@/lib/colors'
import { getWinnerIndex } from '@/lib/roulette'

type Props = {
    members: Member[]
    onResult: (member: Member) => void
    spinning: boolean
    onSpinEnd: () => void
    durationMs: number        // 回転にかける時間
    slicesPerMember?: number  // 1人あたりの分割数（デフォルト1）
}

export default function RouletteCanvas({
    members,
    onResult,
    spinning,
    onSpinEnd,
    durationMs,
    slicesPerMember = 1,
}: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const rotationRef = useRef(0)
    const skipRef = useRef(false)

    const draw = useCallback(
        (currentRotation: number) => {
            const canvas = canvasRef.current
            if (!canvas) return
            const ctx = canvas.getContext('2d')
            if (!ctx) return

            const dpr = window.devicePixelRatio || 1
            const displaySize = Math.min(canvas.parentElement?.clientWidth || 320, 360)
            const pixelSize = Math.round(displaySize * dpr)
            // サイズの再設定は重いので、変わったときだけ行う
            if (canvas.width !== pixelSize) {
                canvas.style.width = `${displaySize}px`
                canvas.style.height = `${displaySize}px`
                canvas.width = pixelSize
                canvas.height = pixelSize
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

            const cx = displaySize / 2
            const cy = displaySize / 2
            const radius = displaySize / 2 - 10

            // 総分割数 = メンバー数 × 1人あたりの分割数
            const totalSlices = members.length * slicesPerMember
            const sliceAngle = (2 * Math.PI) / totalSlices

            ctx.clearRect(0, 0, displaySize, displaySize)

            // Shadow
            ctx.save()
            ctx.beginPath()
            ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2)
            ctx.shadowColor = 'rgba(139, 92, 246, 0.3)'
            ctx.shadowBlur = 20
            ctx.fillStyle = 'transparent'
            ctx.fill()
            ctx.restore()

            // Draw slices - 交互に配置（青、橙、紫、青、橙、紫...）
            for (let i = 0; i < totalSlices; i++) {
                // 交互に配置: i番目のスライスは (i % members.length) 番目のメンバー
                const memberIndex = i % members.length
                const member = members[memberIndex]

                const startAngle = i * sliceAngle + currentRotation
                const endAngle = startAngle + sliceAngle

                // Draw slice
                ctx.beginPath()
                ctx.moveTo(cx, cy)
                ctx.arc(cx, cy, radius, startAngle, endAngle)
                ctx.closePath()
                ctx.fillStyle = memberColor(memberIndex)
                ctx.fill()
                ctx.strokeStyle = 'rgba(0,0,0,0.3)'
                ctx.lineWidth = 2
                ctx.stroke()

                // Draw text - 各メンバーの最初のスライスにのみ表示
                // slicesPerMemberが3で3人なら、0,3,6番目に表示（各メンバーの最初）
                const memberSliceCount = Math.floor(i / members.length) // このメンバーの何番目のスライスか
                if (memberSliceCount === 0) {
                    ctx.save()
                    ctx.translate(cx, cy)
                    ctx.rotate(startAngle + sliceAngle / 2)
                    ctx.textAlign = 'center'
                    ctx.textBaseline = 'middle'
                    ctx.fillStyle = '#fff'
                    ctx.font = `bold ${Math.max(12, Math.min(16, 200 / members.length))}px sans-serif`
                    ctx.shadowColor = 'rgba(0,0,0,0.5)'
                    ctx.shadowBlur = 3
                    ctx.fillText(member.name, radius * 0.6, 0)
                    ctx.restore()
                }
            }

            // Center circle
            ctx.beginPath()
            ctx.arc(cx, cy, 20, 0, Math.PI * 2)
            const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 20)
            gradient.addColorStop(0, '#c084fc')
            gradient.addColorStop(1, '#7c3aed')
            ctx.fillStyle = gradient
            ctx.fill()
            ctx.strokeStyle = '#fff'
            ctx.lineWidth = 3
            ctx.stroke()

            // Arrow pointer (top - pointing down)
            ctx.beginPath()
            ctx.moveTo(cx, 5)
            ctx.lineTo(cx - 12, 0)
            ctx.lineTo(cx + 12, 0)
            ctx.closePath()
            ctx.fillStyle = '#ef4444'
            ctx.fill()
            ctx.strokeStyle = '#fff'
            ctx.lineWidth = 1
            ctx.stroke()

            // Arrow body
            ctx.beginPath()
            ctx.moveTo(cx, 0)
            ctx.lineTo(cx, 18)
            ctx.strokeStyle = '#ef4444'
            ctx.lineWidth = 3
            ctx.stroke()
        },
        [members, slicesPerMember]
    )

    // Spin animation
    useEffect(() => {
        if (!spinning) return

        // 6回転ぶんの幅で一様に選ぶため、どの位置にも等しい確率で止まる
        const totalRotation = Math.PI * 16 + Math.random() * Math.PI * 12 // 8〜14回転
        const baseRotation = rotationRef.current
        const startTime = performance.now()
        let frame = 0
        skipRef.current = false

        const animate = (now: number) => {
            const progress = skipRef.current
                ? 1
                : Math.min(Math.max((now - startTime) / durationMs, 0), 1)

            // Ease out quint — last few seconds get very slow
            const eased = 1 - Math.pow(1 - progress, 5)
            rotationRef.current = baseRotation + totalRotation * eased
            draw(rotationRef.current)

            if (progress < 1) {
                frame = requestAnimationFrame(animate)
            } else {
                onResult(
                    members[getWinnerIndex(rotationRef.current, members.length, slicesPerMember)]
                )
                onSpinEnd()
            }
        }

        frame = requestAnimationFrame(animate)
        return () => cancelAnimationFrame(frame)
        // 回転中に条件が変わっても、始めたときの内容で最後まで回す
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [spinning])

    // 初回と、画面サイズや表示内容が変わったときの描画
    useEffect(() => {
        const redraw = () => draw(rotationRef.current)
        redraw()
        window.addEventListener('resize', redraw)
        return () => window.removeEventListener('resize', redraw)
    }, [draw])

    return (
        <div className="flex flex-col items-center gap-4">
            <canvas
                ref={canvasRef}
                role="img"
                aria-label={`${members.map((m) => m.name).join('、')}のルーレット`}
                className="max-w-full"
            />
            {spinning && (
                <button
                    onClick={() => {
                        skipRef.current = true
                    }}
                    className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 active:scale-95"
                >
                    スキップして結果を見る
                </button>
            )}
        </div>
    )
}
