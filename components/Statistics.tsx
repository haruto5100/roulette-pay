'use client'

import { Payment, Member } from '@/types'
import {
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from 'recharts'

type Props = {
    payments: Payment[]
    members: Member[]
}

const COLORS = [
    '#8b5cf6',
    '#06b6d4',
    '#f59e0b',
    '#ef4444',
    '#10b981',
    '#ec4899',
    '#6366f1',
    '#f97316',
    '#14b8a6',
    '#a855f7',
]

export default function Statistics({ payments, members }: Props) {
    if (payments.length === 0) {
        return (
            <div className="text-center py-8 text-gray-500">
                <p>統計データがありません</p>
            </div>
        )
    }

    // sharesから集計
    const memberStats: Record<string, { total: number; count: number }> = {}
    members.forEach((m) => {
        memberStats[m.id] = { total: 0, count: 0 }
    })

    payments.forEach((p) => {
        p.shares.forEach((share) => {
            if (memberStats[share.memberId]) {
                memberStats[share.memberId].total += share.amount
                memberStats[share.memberId].count += 1
            }
        })
    })

    const pieData = members
        .map((m) => ({
            name: m.name,
            value: memberStats[m.id]?.total || 0,
        }))
        .filter((d) => d.value > 0)

    const barData = members
        .map((m) => ({
            name: m.name,
            回数: memberStats[m.id]?.count || 0,
        }))
        .filter((d) => d.回数 > 0)

    return (
        <div className="space-y-6">
            <h3 className="text-base font-semibold text-gray-300 flex items-center gap-2">
                <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                統計
            </h3>

            {/* 円グラフ */}
            <div className="bg-gray-800/40 border border-gray-700/30 rounded-xl p-4">
                <p className="text-sm text-gray-400 mb-3 font-medium">メンバー別支払総額</p>
                <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                        <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={80}
                            paddingAngle={3}
                            dataKey="value"
                            label={false}
                        >
                            {pieData.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            formatter={(value) => `¥${Number(value).toLocaleString()}`}
                            contentStyle={{
                                backgroundColor: '#1f2937',
                                border: '1px solid #374151',
                                borderRadius: '12px',
                                color: '#fff',
                            }}
                            itemStyle={{
                                color: '#fff',
                            }}
                            labelStyle={{
                                color: '#fff',
                            }}
                        />
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            formatter={(value, entry) => {
                                const data = entry.payload as { value: number };
                                return (
                                    <span style={{ color: '#fff' }}>
                                        {value}: ¥{data.value.toLocaleString()}
                                    </span>
                                );
                            }}
                            wrapperStyle={{
                                fontSize: '12px',
                            }}
                            iconType="circle"
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* 棒グラフ */}
            <div className="bg-gray-800/40 border border-gray-700/30 rounded-xl p-4">
                <p className="text-sm text-gray-400 mb-3 font-medium">支払回数</p>
                <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={barData}>
                        <XAxis dataKey="name" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                        <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} allowDecimals={false} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#1f2937',
                                border: '1px solid #374151',
                                borderRadius: '12px',
                                color: '#fff',
                            }}
                            itemStyle={{
                                color: '#fff',
                            }}
                            labelStyle={{
                                color: '#fff',
                            }}
                        />
                        <Legend />
                        <Bar dataKey="回数" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}
