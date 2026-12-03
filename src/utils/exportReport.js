/**
 * Export tabular financial & operational reports as Excel-compatible CSV or Print/PDF.
 */

export function exportToCSV(filename, headers = [], rows = []) {
  const escapeCell = (val) => {
    const str = String(val ?? '')
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ]

  // UTF-8 BOM so Microsoft Excel opens PKR & special characters cleanly
  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportToPrintPDF({ title, subtitle, summaryCards = [], headers = [], rows = [] }) {
  const win = window.open('', '_blank', 'width=960,height=760')
  if (!win) return false

  const escapeHtml = (val) =>
    String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')

  const getStatusStyle = (statusText) => {
    const s = String(statusText || '').toLowerCase()
    if (s === 'paid' || s === 'completed' || s === 'active') {
      return 'background:#ECFDF5;color:#059669;border:1px solid #A7F3D0;'
    }
    if (s === 'overdue') {
      return 'background:#FFF1F2;color:#E11D48;border:1px solid #FECDD3;'
    }
    if (s === 'pending' || s === 'partially paid' || s === 'due soon' || s === 'in progress') {
      return 'background:#FFFBEB;color:#D97706;border:1px solid #FDE68A;'
    }
    return 'background:#F5F3FF;color:#6D28D9;border:1px solid #DDD6FE;'
  }

  const summaryHtml = summaryCards
    .map(
      (c, idx) => `
      <div class="kpi-card ${idx === 0 ? 'kpi-accent-green' : idx === 1 ? 'kpi-accent-violet' : idx === 2 ? 'kpi-accent-teal' : 'kpi-accent-amber'}">
        <div class="kpi-label">${escapeHtml(c.label)}</div>
        <div class="kpi-value">${escapeHtml(c.value)}</div>
      </div>`
    )
    .join('')

  const headerHtml = headers
    .map((h, idx) => {
      const isAmount = idx === headers.length - 1 && String(h).toLowerCase().includes('amount')
      return `<th style="${isAmount ? 'text-align:right;' : 'text-align:left;'}">${escapeHtml(h)}</th>`
    })
    .join('')

  const rowsHtml = rows.length
    ? rows
        .map(
          (r) =>
            `<tr>${r
              .map((cell, idx) => {
                const text = String(cell ?? '')
                const isLast = idx === r.length - 1
                const isStatusCol = headers[idx] && String(headers[idx]).toLowerCase() === 'status'
                const isCatCol = headers[idx] && String(headers[idx]).toLowerCase() === 'category'
                if (isStatusCol || isCatCol) {
                  return `<td><span class="badge" style="${getStatusStyle(text)}">${escapeHtml(text)}</span></td>`
                }
                if (isLast && (text.startsWith('+') || text.startsWith('-') || text.includes('PKR'))) {
                  const isIncome = text.startsWith('+')
                  return `<td class="amount-cell" style="color:${isIncome ? '#059669' : '#0F172A'};">${escapeHtml(text)}</td>`
                }
                return `<td>${escapeHtml(text)}</td>`
              })
              .join('')}</tr>`
        )
        .join('')
    : `<tr><td colspan="${Math.max(headers.length, 1)}" style="text-align:center;padding:24px;color:#64748B;">No records match the selected filters.</td></tr>`

  win.document.open()
  win.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)} — Dizoora</title>
    <style>
      @page {
        size: A4;
        margin: 14mm;
      }
      * {
        box-sizing: border-box;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
      }
      body {
        margin: 0;
        padding: 28px;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        color: #0F172A;
        background: #FFFFFF;
        line-height: 1.45;
      }
      .sheet {
        max-width: 900px;
        margin: 0 auto;
      }
      .header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 16px;
        padding: 20px 24px;
        border-radius: 14px;
        background: linear-gradient(135deg, #172033 0%, #24223B 100%);
        color: #FFFFFF;
        margin-bottom: 20px;
      }
      .brand-pill {
        display: inline-block;
        padding: 3px 10px;
        border-radius: 999px;
        background: rgba(124, 93, 250, 0.28);
        border: 1px solid rgba(167, 148, 255, 0.45);
        color: #A794FF;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        margin-bottom: 6px;
      }
      .header h1 {
        margin: 0;
        font-size: 19px;
        font-weight: 800;
        letter-spacing: -0.01em;
        color: #FFFFFF;
      }
      .header-sub {
        margin-top: 4px;
        font-size: 12px;
        color: #CBD5E1;
      }
      .header-meta {
        text-align: right;
        font-size: 11px;
        color: #CBD5E1;
        white-space: nowrap;
      }
      .header-meta strong {
        display: block;
        font-size: 12px;
        color: #20E370;
        margin-bottom: 2px;
      }
      .kpi-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 22px;
        break-inside: avoid;
      }
      .kpi-card {
        border: 1px solid #E2E8F0;
        border-top: 3px solid #7C5DFA;
        border-radius: 12px;
        padding: 13px 14px;
        background: #F8FAFC;
      }
      .kpi-accent-green { border-top-color: #20E370; }
      .kpi-accent-violet { border-top-color: #7C5DFA; }
      .kpi-accent-teal { border-top-color: #10B981; }
      .kpi-accent-amber { border-top-color: #F5B731; }
      .kpi-label {
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: #64748B;
      }
      .kpi-value {
        margin-top: 6px;
        font-size: 16px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        color: #0F172A;
      }
      .table-wrap {
        border: 1px solid #E2E8F0;
        border-radius: 12px;
        overflow: hidden;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      thead {
        display: table-header-group;
      }
      th {
        background: #F1F5F9;
        padding: 10px 12px;
        border-bottom: 2px solid #E2E8F0;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: #475569;
      }
      td {
        padding: 10px 12px;
        border-bottom: 1px solid #F1F5F9;
        font-size: 11.5px;
        color: #1E293B;
        vertical-align: middle;
      }
      tbody tr {
        break-inside: avoid;
      }
      tbody tr:nth-child(even) {
        background: #F8FAFC;
      }
      tbody tr:last-child td {
        border-bottom: none;
      }
      .amount-cell {
        text-align: right;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .badge {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 10px;
        font-weight: 700;
        white-space: nowrap;
      }
      .footer {
        margin-top: 22px;
        padding-top: 12px;
        border-top: 1px solid #E2E8F0;
        display: flex;
        justify-content: space-between;
        font-size: 10px;
        color: #64748B;
      }
      @media print {
        body { padding: 0; }
        .kpi-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      }
    </style>
  </head>
  <body>
    <div class="sheet">
      <div class="header">
        <div>
          <div class="brand-pill">Dizoora Property Management</div>
          <h1>${escapeHtml(title)}</h1>
          ${subtitle ? `<div class="header-sub">${escapeHtml(subtitle)}</div>` : ''}
        </div>
        <div class="header-meta">
          <strong>Financial Statement</strong>
          Generated: ${new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
        </div>
      </div>

      ${summaryHtml ? `<div class="kpi-grid">${summaryHtml}</div>` : ''}

      <div class="table-wrap">
        <table>
          <thead><tr>${headerHtml}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>

      <div class="footer">
        <span>Dizoora · Smart Property. Seamless Management.</span>
        <span>Total Records: ${rows.length}</span>
      </div>
    </div>
  </body>
</html>`)
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 300)
  return true
}

export function printPaymentReceiptPDF(receipt) {
  if (!receipt) return false
  const win = window.open('', '_blank', 'width=820,height=720')
  if (!win) return false

  const fmt = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK')}`

  win.document.write(`<!doctype html>
<html>
  <head>
    <title>Receipt ${receipt.receiptNumber} — Dizoora</title>
    <style>
      body { font-family: Inter, system-ui, sans-serif; padding: 36px; color: #0f172a; background: #fff; }
      .box { max-width: 680px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; }
      .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 13px; }
      .label { color: #64748b; }
      .val { font-weight: 600; color: #0f172a; text-align: right; }
      @media print { body { padding: 0; } .box { border: none; } }
    </style>
  </head>
  <body>
    <div class="box">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #7C5DFA;padding-bottom:16px;margin-bottom:20px;">
        <div>
          <div style="font-size:22px;font-weight:800;color:#172033;">Dizoora</div>
          <div style="font-size:11px;color:#64748b;">Smart Property. Seamless Management.</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:11px;color:#64748b;text-transform:uppercase;">Official Payment Receipt</div>
          <div style="font-size:16px;font-weight:700;color:#7C5DFA;">${receipt.receiptNumber}</div>
        </div>
      </div>

      <div class="row"><span class="label">Property</span><span class="val">${receipt.propertyName}</span></div>
      <div class="row"><span class="label">Unit / Floor</span><span class="val">${receipt.unitName || '—'}</span></div>
      <div class="row"><span class="label">Payer / Family</span><span class="val">${receipt.payerName}</span></div>
      <div class="row"><span class="label">Payment Purpose</span><span class="val">${receipt.purpose} (${receipt.sourceType})</span></div>
      <div class="row"><span class="label">Payment Date</span><span class="val">${receipt.paymentDate}</span></div>
      <div class="row"><span class="label">Payment Method</span><span class="val">${receipt.method}</span></div>
      <div class="row"><span class="label">Reference No.</span><span class="val">${receipt.referenceNumber || '—'}</span></div>
      <div class="row"><span class="label">Total Due</span><span class="val">${fmt(receipt.totalDue)}</span></div>
      <div class="row"><span class="label">Amount Paid</span><span class="val" style="color:#059669;font-size:15px;">${fmt(receipt.amountPaid)}</span></div>
      <div class="row"><span class="label">Remaining Balance</span><span class="val">${fmt(receipt.remainingBalance)}</span></div>
      <div class="row" style="border-bottom:none;"><span class="label">Payment Status</span><span class="val">${receipt.status}</span></div>
      ${receipt.notes ? `<div style="margin-top:14px;padding:10px 12px;background:#f8fafc;border-radius:8px;font-size:12px;color:#475569;"><strong>Notes:</strong> ${receipt.notes}</div>` : ''}
      <div style="margin-top:24px;font-size:11px;color:#94a3b8;text-align:center;">Generated electronically by Dizoora Property Management</div>
    </div>
  </body>
</html>`)
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 250)
  return true
}

