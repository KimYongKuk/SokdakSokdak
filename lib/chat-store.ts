// DB 스키마 기반 메시지 타입
export interface ChatMessage {
  id: string
  participant_id: string
  nickname: string
  content: string
  created_at: string // ISO 8601 timestamp from DB
}

export function formatTime(isoString: string): string {
  const date = new Date(isoString)
  const hours = date.getHours()
  const minutes = date.getMinutes().toString().padStart(2, "0")
  const period = hours < 12 ? "오전" : "오후"
  const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours
  return `${period} ${displayHours}:${minutes}`
}
