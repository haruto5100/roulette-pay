export type Member = {
  id: string
  name: string
  archived?: boolean // 支払い履歴があるため、削除せず非表示にしたメンバー
}

export type PaymentShare = {
  memberId: string
  amount: number
}

export type Payment = {
  id: string
  totalAmount: number
  memo: string
  date: string
  shares: PaymentShare[]
}

export type EventGroup = {
  id: string
  name: string
  members: Member[]
  payments: Payment[]
}
