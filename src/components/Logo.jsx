export function Logo({ showTagline = false, compact = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#625CEB] text-white shadow-sm shadow-[#625CEB]/25">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M4 10.5L12 4L20 10.5V19C20 19.5523 19.5523 20 19 20H5C4.44772 20 4 19.5523 4 19V10.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9 20V13.5C9 12.6716 9.67157 12 10.5 12H13.5C14.3284 12 15 12.6716 15 13.5V20"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="min-w-0">
          <div className="font-display text-lg font-bold leading-none tracking-tight text-[#172033] dark:text-[#E8ECF8]">
            Dizoora
          </div>
          {showTagline && (
            <p className="mt-1 text-[11px] font-medium tracking-wide text-slate-500 dark:text-[#929DBB]">
              Smart Property. Seamless Management.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
