"use client"

import { useState, useRef, useEffect } from "react"
import { Send } from "lucide-react"

interface MessageInputProps {
  onSend: (content: string) => void
}

export function MessageInput({ onSend }: MessageInputProps) {
  const [value, setValue] = useState("")
  const [isThrottled, setIsThrottled] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = Math.min(el.scrollHeight, 120) + "px"
  }, [value])

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleSend() {
    const trimmed = value.trim()
    if (!trimmed || isThrottled) return
    onSend(trimmed)
    setValue("")

    // 1초 스팸 쓰로틀링 (기획서 EX-05)
    setIsThrottled(true)
    setTimeout(() => setIsThrottled(false), 1000)
  }

  const isDisabled = value.trim().length === 0 || isThrottled

  return (
    <div className="flex shrink-0 items-end gap-2 border-t border-border bg-card/80 px-4 py-3 backdrop-blur-sm">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="메시지를 입력하세요..."
        rows={1}
        className="flex-1 resize-none overflow-hidden rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        aria-label="Message input"
      />
      <button
        onClick={handleSend}
        disabled={isDisabled}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        aria-label="Send message"
      >
        <Send className="h-4 w-4" />
      </button>
    </div>
  )
}
