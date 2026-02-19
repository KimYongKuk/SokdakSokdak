"use client"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { generateRandomNickname, setNickname, setParticipantId } from "@/lib/nickname-store"

export function EntryForm() {
  const [name, setName] = useState("")
  const [isEntering, setIsEntering] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function handleEnter() {
    if (isEntering) return
    setIsEntering(true)

    try {
      const finalNickname = name.trim() || generateRandomNickname()

      // 1. Supabase 익명 인증
      await supabase.auth.signInAnonymously()

      // 2. participants 테이블에 INSERT
      const { data, error } = await supabase
        .from("participants")
        .insert({ nickname: finalNickname })
        .select("id, nickname")
        .single()

      if (error) throw error

      // 3. sessionStorage에 닉네임 + participant_id 저장
      setNickname(data.nickname)
      setParticipantId(data.id)

      router.push("/chat")
    } catch (err) {
      console.error("입장 실패:", err)
      setIsEntering(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault()
      handleEnter()
    }
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-background px-4">
      <div className="flex w-full max-w-sm flex-col items-center">
        <span className="text-6xl" role="img" aria-label="Shushing face">
          {"🤫"}
        </span>

        <h1 className="mt-3 text-4xl font-bold text-foreground text-balance text-center">
          {"속닥속닥"}
        </h1>

        <p className="mt-2 text-lg text-muted-foreground">
          {"워크샵의 익명 소통 채널"}
        </p>

        <input
          ref={inputRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="닉네임을 입력하세요..."
          className="mt-8 w-full rounded-xl border border-border bg-card px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
          aria-label="Nickname input"
        />

        <p className="mt-2 text-sm text-muted-foreground">
          {"비워두면 랜덤 닉네임이 부여돼요"}
        </p>

        <button
          onClick={handleEnter}
          disabled={isEntering}
          className="mt-4 w-full rounded-xl bg-primary py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {isEntering ? "입장 중..." : "입장하기 →"}
        </button>
      </div>
    </main>
  )
}
