import { Building2, ChevronRight, MapPin } from 'lucide-react'

/**
 * Clickable property selection cards for organizing Rent Records by property.
 * Filters units and rent records strictly by propertyId.
 */
export function RentPropertyCards({
  properties = [],
  units = [],
  records = [],
  getRecordPropertyId = (r) => r.propertyId,
  isRecordPaid = (r) => (r.rentStatus || r.status) === 'Paid',
  onSelectProperty,
}) {
  if (!properties.length) {
    return (
      <div className="dz-card rounded-2xl p-6 text-center text-xs text-slate-500 dark:text-[#9A96B8]">
        No properties found. Add a property first to manage its rent records.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((prop) => {
        const propUnits = units.filter((u) => u.propertyId === prop.id)
        const propRecords = records.filter((r) => getRecordPropertyId(r) === prop.id)
        const paidCount = propRecords.filter((r) => isRecordPaid(r)).length
        const pendingCount = propRecords.length - paidCount

        return (
          <button
            key={prop.id}
            type="button"
            onClick={() => onSelectProperty(prop.id)}
            className="dz-card group flex flex-col justify-between rounded-2xl p-4 text-left transition-all hover:border-[#7C5DFA]/60 hover:shadow-md dark:hover:border-[#7C5DFA]/60"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7C5DFA]/10 text-[#7C5DFA] dark:bg-[#7C5DFA]/20 dark:text-[#A794FF]">
                    <Building2 className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#172033] group-hover:text-[#7C5DFA] dark:text-[#F1F0F9] dark:group-hover:text-[#A794FF]">
                      {prop.name}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500 dark:text-[#9A96B8]">
                      <MapPin className="h-3 w-3 shrink-0" />
                      <span className="truncate">{prop.location || 'Location not set'}</span>
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#7C5DFA]" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[#E5EAF2] bg-[#F7F9FC] px-3 py-2 dark:border-[#353254] dark:bg-[#19182B]">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#9A96B8]">
                    Total Units
                  </p>
                  <p className="mt-0.5 font-display text-sm font-bold tabular-nums text-[#172033] dark:text-[#F1F0F9]">
                    {propUnits.length}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5EAF2] bg-[#F7F9FC] px-3 py-2 dark:border-[#353254] dark:bg-[#19182B]">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#9A96B8]">
                    Rent Records
                  </p>
                  <p className="mt-0.5 font-display text-sm font-bold tabular-nums text-[#172033] dark:text-[#F1F0F9]">
                    {propRecords.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#E5EAF2] pt-3 text-xs dark:border-[#353254]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Pending: {pendingCount}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-[#20E370]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-[#20E370]" />
                Paid: {paidCount}
              </span>
            </div>
          </button>
        )
      })}
    </div>
  )
}

