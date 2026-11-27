export function Logo() {
  return (
    <div
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-prompt via-chart-3 to-completion p-px"
    >
      <div className="flex size-full items-center justify-center rounded-[7px] bg-background">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" strokeWidth="2" strokeLinecap="round">
          <path d="M4 7h7M4 12h11M4 17h7" className="stroke-prompt" />
          <circle cx="18" cy="7" r="2" className="fill-completion" />
          <circle cx="18" cy="17" r="2" className="fill-completion" />
        </svg>
      </div>
    </div>
  )
}
