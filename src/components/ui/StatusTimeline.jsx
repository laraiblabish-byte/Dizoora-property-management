import { Check } from 'lucide-react'

const STAGES = ['Pending', 'Scheduled', 'In Progress', 'Completed']

export function StatusTimeline({ currentStatus = 'Pending', approved = false }) {
  const normalized = currentStatus === 'Approved' ? 'Completed' : currentStatus
  const activeIdx = Math.max(0, STAGES.indexOf(normalized))
  const steps = approved ? [...STAGES, 'Approved'] : STAGES
  const effectiveIdx = approved ? steps.length - 1 : activeIdx

  return (
    <div className="py-2">
      <p className="mb-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
        Workflow Timeline
      </p>
      <div className="flex items-center justify-between gap-1">
        {steps.map((step, idx) => {
          const done = idx <= effectiveIdx
          return (
            <div key={step} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold transition-colors ${
                    done
                      ? 'bg-[#20E370] text-[#101631]'
                      : 'border border-[#E5EAF2] bg-slate-100 text-slate-400 dark:border-[#353254] dark:bg-[#2E2B4A] dark:text-[#9A96B8]'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </div>
                <span
                  className={`text-center text-[10px] font-semibold ${
                    done
                      ? 'text-[#172033] dark:text-[#F1F0F9]'
                      : 'text-slate-400 dark:text-[#9A96B8]'
                  }`}
                >
                  {step}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <div
                  className={`mx-1 -mt-4 h-0.5 flex-1 rounded-full ${
                    idx < effectiveIdx
                      ? 'bg-[#20E370]'
                      : 'bg-slate-200 dark:bg-[#353254]'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

