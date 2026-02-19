"use client"

interface ChatHeaderProps {
  onlineCount: number
  isConnected: boolean
}

export function ChatHeader({ onlineCount, isConnected }: ChatHeaderProps) {
  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="text-xl" role="img" aria-label="Shushing face">
            {"🤫"}
          </span>
          <span className="text-lg font-bold text-foreground">{"속닥속닥"}</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500" aria-hidden="true" />
          <span className="text-sm text-muted-foreground">
            {"현재 "}
            {onlineCount}
            {"명 접속 중"}
          </span>
        </div>
      </header>

      {!isConnected && (
        <div className="bg-destructive/90 py-1 text-center text-sm text-destructive-foreground" role="alert">
          {"연결이 끊겼습니다. 재연결 중..."}
        </div>
      )}
    </>
  )
}
