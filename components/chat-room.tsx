"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { getNickname, getParticipantId } from "@/lib/nickname-store"
import { type ChatMessage } from "@/lib/chat-store"
import { ChatHeader } from "@/components/chat-header"
import { MessageBubble } from "@/components/message-bubble"
import { MessageInput } from "@/components/message-input"
import { ArrowDown } from "lucide-react"
import type { RealtimeChannel } from "@supabase/supabase-js"

export function ChatRoom() {
  const router = useRouter()
  const [nickname, setNicknameState] = useState<string | null>(null)
  const [participantId, setParticipantIdState] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [onlineCount, setOnlineCount] = useState(0)
  const [isConnected, setIsConnected] = useState(true)
  const [showNewMessage, setShowNewMessage] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const feedRef = useRef<HTMLDivElement>(null)
  const isAtBottomRef = useRef(true)
  const channelRef = useRef<RealtimeChannel | null>(null)

  // 초기화: 닉네임 확인 → 최근 메시지 로드 → Realtime 구독 + Presence 등록
  useEffect(() => {
    const storedNickname = getNickname()
    const storedParticipantId = getParticipantId()

    if (!storedNickname || !storedParticipantId) {
      router.replace("/")
      return
    }

    setNicknameState(storedNickname)
    setParticipantIdState(storedParticipantId)
    setShowToast(true)
    const toastTimer = setTimeout(() => setShowToast(false), 3000)

    // 최근 50개 메시지 로드
    async function loadMessages() {
      const { data, error } = await supabase
        .from("messages")
        .select("id, participant_id, nickname, content, created_at")
        .order("created_at", { ascending: false })
        .limit(50)

      if (!error && data) {
        // DB에서는 최신순으로 가져왔으므로 reverse하여 시간순 표시
        setMessages(data.reverse())
      }
    }

    loadMessages()

    // Realtime 채널 구독 (메시지 + Presence)
    const channel = supabase.channel("chat-room", {
      config: { presence: { key: storedParticipantId } },
    })

    // 새 메시지 수신 (INSERT 이벤트)
    channel.on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages" },
      (payload) => {
        const newMsg = payload.new as ChatMessage
        setMessages((prev) => {
          // 중복 방지 (자기 메시지가 optimistic + realtime 양쪽으로 올 수 있음)
          if (prev.some((m) => m.id === newMsg.id)) return prev
          return [...prev, newMsg]
        })
      }
    )

    // Presence: 접속자 수 실시간 감지
    channel.on("presence", { event: "sync" }, () => {
      const state = channel.presenceState()
      setOnlineCount(Object.keys(state).length)
    })

    channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        setIsConnected(true)
        // Presence에 자신 등록
        await channel.track({
          nickname: storedNickname,
          joinedAt: new Date().toISOString(),
        })
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        setIsConnected(false)
      }
    })

    channelRef.current = channel

    return () => {
      clearTimeout(toastTimer)
      supabase.removeChannel(channel)
    }
  }, [router])

  // 스크롤 관리
  const scrollToBottom = useCallback(() => {
    const feed = feedRef.current
    if (!feed) return
    feed.scrollTo({ top: feed.scrollHeight, behavior: "smooth" })
  }, [])

  useEffect(() => {
    if (isAtBottomRef.current) {
      scrollToBottom()
    } else if (
      messages.length > 0 &&
      messages[messages.length - 1].participant_id !== participantId
    ) {
      setShowNewMessage(true)
    }
  }, [messages, scrollToBottom, participantId])

  function handleScroll() {
    const feed = feedRef.current
    if (!feed) return
    const threshold = 100
    const atBottom = feed.scrollHeight - feed.scrollTop - feed.clientHeight < threshold
    isAtBottomRef.current = atBottom
    if (atBottom) {
      setShowNewMessage(false)
    }
  }

  // 메시지 전송: Supabase messages 테이블에 INSERT
  async function handleSend(content: string) {
    if (!nickname || !participantId) return

    const { error } = await supabase.from("messages").insert({
      participant_id: participantId,
      nickname,
      content,
    })

    if (error) {
      console.error("메시지 전송 실패:", error)
      return
    }

    // 전송 성공 시 자동 스크롤
    isAtBottomRef.current = true
    setTimeout(scrollToBottom, 50)
  }

  function handleNewMessageClick() {
    setShowNewMessage(false)
    scrollToBottom()
  }

  if (!nickname) {
    return (
      <div className="flex h-svh items-center justify-center bg-background">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="mx-auto flex h-svh max-w-2xl flex-col border-x border-border bg-background">
      <ChatHeader onlineCount={onlineCount} isConnected={isConnected} />

      {/* Toast */}
      {showToast && (
        <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="rounded-lg border border-accent/50 bg-card px-4 py-2 text-sm text-foreground shadow-lg">
            {nickname}
            {"님으로 입장했습니다 👋"}
          </div>
        </div>
      )}

      {/* Message Feed */}
      <div
        ref={feedRef}
        onScroll={handleScroll}
        className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4"
        role="log"
        aria-label="Chat messages"
      >
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isMine={msg.participant_id === participantId}
          />
        ))}
      </div>

      {/* New message floating button */}
      {showNewMessage && (
        <div className="absolute bottom-20 left-1/2 z-40 -translate-x-1/2">
          <button
            onClick={handleNewMessageClick}
            className="flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground shadow-lg transition-colors hover:bg-primary/90"
          >
            <ArrowDown className="h-3.5 w-3.5" />
            {"새 메시지"}
          </button>
        </div>
      )}

      <MessageInput onSend={handleSend} />
    </div>
  )
}
