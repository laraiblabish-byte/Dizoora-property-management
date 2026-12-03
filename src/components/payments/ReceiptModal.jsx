import { Download, Printer } from 'lucide-react'
import { Logo } from '../Logo'
import { StatusBadge } from '../StatusBadge'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { formatPKR } from '../../utils/currency'
import { exportToCSV, printPaymentReceiptPDF } from '../../utils/exportReport'

export function ReceiptModal({ receipt, open, onClose }) {
  if (!receipt) return null

  const rows = [
    ['Property', receipt.propertyName],
    ['Unit / Floor', receipt.unitName || '—'],
    ['Payer / Family', receipt.payerName],
    ['Purpose', `${receipt.purpose} (${receipt.sourceType})`],
    ['Payment Date', receipt.paymentDate],
    ['Payment Method', receipt.method],
    ['Reference No.', receipt.referenceNumber || '—'],
    ['Total Due', formatPKR(receipt.totalDue)],
    ['Amount Paid', formatPKR(receipt.amountPaid)],
    ['Remaining Balance', formatPKR(receipt.remainingBalance)],
  ]

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Digital Payment Receipt"
      subtitle={`Receipt ${receipt.receiptNumber}`}
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportToCSV(
                `receipt-${receipt.receiptNumber}`,
                ['Field', 'Value'],
                [['Receipt Number', receipt.receiptNumber], ...rows, ['Status', receipt.status]]
              )
            }
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </Button>
          <Button size="sm" onClick={() => printPaymentReceiptPDF(receipt)}>
            <Printer className="h-3.5 w-3.5" />
            Print / Save PDF
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="dz-elevated flex items-center justify-between rounded-xl p-3.5">
          <Logo showTagline />
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#9A96B8]">
              Receipt No.
            </p>
            <p className="font-display text-xs font-bold text-[#7C5DFA] dark:text-[#20E370]">
              {receipt.receiptNumber}
            </p>
            <StatusBadge label={receipt.status} className="mt-1" />
          </div>
        </div>

        <div className="divide-y divide-[#E5EAF2] rounded-xl border border-[#E5EAF2] px-3.5 dark:divide-[#353254] dark:border-[#353254]">
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="flex items-center justify-between gap-3 py-2 text-xs"
            >
              <span className="text-slate-500 dark:text-[#9A96B8]">{label}</span>
              <span
                className={`text-right font-semibold ${
                  label === 'Amount Paid'
                    ? 'tabular-nums text-emerald-600 dark:text-[#20E370]'
                    : 'text-[#172033] dark:text-[#F1F0F9]'
                }`}
              >
                {value}
              </span>
            </div>
          ))}
        </div>

        {receipt.notes && (
          <div className="dz-elevated rounded-xl p-3 text-xs">
            <span className="font-semibold text-[#172033] dark:text-[#F1F0F9]">
              Notes:{' '}
            </span>
            <span className="text-slate-500 dark:text-[#9A96B8]">{receipt.notes}</span>
          </div>
        )}
      </div>
    </Modal>
  )
}

