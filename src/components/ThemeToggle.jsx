import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/useTheme'

export function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5EAF2] bg-white text-slate-600 transition-colors hover:border-[#625CEB]/50 hover:text-[#625CEB] active:scale-95 dark:border-[#354064] dark:bg-[#242D50] dark:text-[#E8ECF8] dark:hover:border-[#625CEB] dark:hover:text-[#20BFAF] ${className}`}
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  )
}
