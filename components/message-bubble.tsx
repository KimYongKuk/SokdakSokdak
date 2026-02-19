"use client"

import { formatTime, type ChatMessage } from "@/lib/chat-store"

interface MessageBubbleProps {
  message: ChatMessage
  isMine: boolean
}

export function MessageBubble({ message, isMine }: MessageBubbleProps) {
  const timeStr = formatTime(message.created_at)

  if (isMine) {
    return (
      <div className="flex flex-col items-end">
        <div className="max-w-[75%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-primary-foreground">
          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <span className="mt-1 text-xs text-muted-foreground">{timeStr}</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-start">
      <span className="mb-1 text-xs font-medium text-accent">{message.nickname}</span>
      <div className="max-w-[75%] rounded-2xl rounded-tl-sm bg-card px-4 py-2.5 text-foreground">
        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
      </div>
      <span className="mt-1 text-xs text-muted-foreground">{timeStr}</span>
    </div>
  )
}
