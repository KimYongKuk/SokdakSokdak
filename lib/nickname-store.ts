// 기획서 명시 랜덤 닉네임 풀
const RANDOM_ADJECTIVES = [
  "익명의", "수줍은", "용감한", "졸린", "배고픈",
  "호기심많은", "느긋한", "씩씩한", "장난꾸러기", "몽글몽글",
]

const RANDOM_ANIMALS = [
  "판다", "고양이", "펭귄", "토끼", "강아지",
  "여우", "코알라", "수달", "햄스터", "다람쥐",
]

export function generateRandomNickname(): string {
  const adj = RANDOM_ADJECTIVES[Math.floor(Math.random() * RANDOM_ADJECTIVES.length)]
  const animal = RANDOM_ANIMALS[Math.floor(Math.random() * RANDOM_ANIMALS.length)]
  return `${adj} ${animal}`
}

const NICKNAME_KEY = "sokdak_nickname"
const PARTICIPANT_ID_KEY = "sokdak_participant_id"

export function getNickname(): string | null {
  if (typeof window === "undefined") return null
  return sessionStorage.getItem(NICKNAME_KEY)
}

export function setNickname(nickname: string): void {
  if (typeof window === "undefined") return
  sessionStorage.setItem(NICKNAME_KEY, nickname)
}

export function getParticipantId(): string | null {
  if (typeof window === "undefined") return null
  return sessionStorage.getItem(PARTICIPANT_ID_KEY)
}

export function setParticipantId(id: string): void {
  if (typeof window === "undefined") return
  sessionStorage.setItem(PARTICIPANT_ID_KEY, id)
}

export function clearSession(): void {
  if (typeof window === "undefined") return
  sessionStorage.removeItem(NICKNAME_KEY)
  sessionStorage.removeItem(PARTICIPANT_ID_KEY)
}
