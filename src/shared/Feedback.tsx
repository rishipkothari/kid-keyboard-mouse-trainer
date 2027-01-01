// === FEEDBACK ===
// Short floating messages that say what happened ("The owl woke up.") and the level-up banner. No praise.

export interface FeedbackMessage {
  id: number
  text: string
  kind: 'success' | 'encourage' | 'level'
}

export function Feedback({ message }: { message: FeedbackMessage | null }) {
  if (!message) return null

  if (message.kind === 'level') {
    return (
      <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
        <div
          key={message.id}
          className="animate-pop rounded-full bg-(--accent) px-12 py-6 text-6xl font-extrabold text-(--accent-text) shadow-2xl"
          data-testid="level-up"
        >
          {message.text}
        </div>
      </div>
    )
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-10 z-30 flex justify-center">
      <div
        key={message.id}
        className={`animate-rise rounded-full px-8 py-3 text-3xl font-extrabold shadow-lg ${
          message.kind === 'success' ? 'bg-(--accent) text-(--accent-text)' : 'bg-(--surface) text-(--text)'
        }`}
        data-testid="feedback"
        data-kind={message.kind}
      >
        {message.text}
      </div>
    </div>
  )
}
