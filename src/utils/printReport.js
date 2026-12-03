function escapeHtml(value) {
  return String(value ?? '—')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function getStatusPillHtml(rawValue) {
  const text = String(rawValue ?? '—').trim()
  const lower = text.toLowerCase()
  let bg = '#F1F5F9'
  let color = '#334155'
  let border = '#CBD5E1'

  if (['paid', 'active', 'posted'].includes(lower)) {
    bg = '#ECFDF5'
    color = '#047857'
    border = '#A7F3D0'
  } else if (['pending', 'due soon', 'partially paid'].includes(lower)) {
    bg = '#FFFBEB'
    color = '#B45309'
    border = '#FDE68A'
  } else if (['overdue', 'unpaid', 'paused'].includes(lower)) {
    bg = '#FFF1F2'
    color = '#BE123C'
    border = '#FECDD3'
  }

  return `<span style="display:inline-block;padding:2px 8px;border-radius:9999px;font-size:9.5px;font-weight:700;letter-spacing:0.02em;background:${bg};color:${color};border:1px solid ${border};white-space:nowrap;">${escapeHtml(
    text
  )}</span>`
}

/**
 * Opens a visible, premium A4 Print Preview overlay for only the active tab's records
 * and triggers browser A4 printing with navigation/UI hidden via @media print.
 */
export function printTableReport({
  title,
  subtitle = '',
  meta = [],
  summary = [],
  columns = [],
  rows = [],
}) {
  const existing = document.getElementById('dizoora-print-root')
  if (existing) existing.remove()

  const printedAt = new Date().toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  const docRef = `DZ-${Date.now().toString().slice(-6)}`

  const metaHtml = meta.length
    ? `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">${meta
        .map(
          (m) =>
            `<span style="display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:9999px;background:#F5F3FF;border:1px solid #DDD6FE;font-size:10px;color:#4C1D95;"><strong style="font-weight:700;">${escapeHtml(
              m.label
            )}:</strong> ${escapeHtml(m.value)}</span>`
        )
        .join('')}</div>`
    : ''

  const summaryHtml = summary.length
    ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:18px;">${summary
        .map(
          (s, idx) =>
            `<div style="border:1px solid #E2E8F0;border-top:3px solid ${
              idx === 0 ? '#7C5DFA' : idx === 1 ? '#20E370' : '#0F172A'
            };border-radius:10px;padding:10px 12px;background:#FAFBFD;">
              <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#64748B;">${escapeHtml(
                s.label
              )}</div>
              <div style="margin-top:4px;font-size:14px;font-weight:800;color:#0F172A;font-variant-numeric:tabular-nums;">${escapeHtml(
                s.value
              )}</div>
            </div>`
        )
        .join('')}</div>`
    : ''

  const headerCells = columns
    .map(
      (col) =>
        `<th style="background:#F4F6FB;color:#1E293B;font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;text-align:${
          col.align === 'right' ? 'right' : 'left'
        };padding:9px 10px;border-top:1px solid #CBD5E1;border-bottom:1.5px solid #94A3B8;white-space:nowrap;">${escapeHtml(
          col.label
        )}</th>`
    )
    .join('')

  const bodyRows = rows.length
    ? rows
        .map(
          (row, idx) =>
            `<tr style="page-break-inside:avoid;background:${idx % 2 === 1 ? '#FAFBFD' : '#FFFFFF'};">${columns
              .map((col) => {
                const raw = typeof col.getValue === 'function' ? col.getValue(row) : row[col.key]
                const isStatusCol = String(col.label || '').toLowerCase() === 'status'
                const cellContent = isStatusCol ? getStatusPillHtml(raw) : escapeHtml(raw)
                return `<td style="padding:8.5px 10px;border-bottom:1px solid #E8EDF4;vertical-align:middle;color:#1E293B;font-size:10.5px;text-align:${
                  col.align === 'right' ? 'right' : 'left'
                };font-variant-numeric:tabular-nums;${
                  col.align === 'right' ? 'font-weight:700;color:#0F172A;' : ''
                }">${cellContent}</td>`
              })
              .join('')}</tr>`
        )
        .join('')
    : `<tr><td colspan="${Math.max(
        1,
        columns.length
      )}" style="text-align:center;padding:28px;color:#64748B;font-size:11px;border-bottom:1px solid #E2E8F0;">No records match the current filters.</td></tr>`

  const overlay = document.createElement('div')
  overlay.id = 'dizoora-print-root'
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.78);backdrop-filter:blur(6px);overflow-y:auto;padding:24px 14px;display:flex;flex-direction:column;align-items:center;'

  overlay.innerHTML = `
    <div class="dz-print-toolbar" style="width:100%;max-width:210mm;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;background:linear-gradient(135deg,#1E1B33 0%,#262244 100%);color:#F1F0F9;padding:11px 16px;border-radius:14px;border:1px solid #3D3861;box-shadow:0 14px 30px rgba(0,0,0,0.35);">
      <div>
        <div style="font-size:12.5px;font-weight:700;letter-spacing:0.01em;">A4 Print Preview — ${escapeHtml(
          title
        )}</div>
        <div style="font-size:11px;color:#A5A1C2;">${rows.length} record${
          rows.length === 1 ? '' : 's'
        } · Formatted for A4 Portrait</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <button type="button" data-print-action="print" style="background:linear-gradient(135deg,#7C5DFA 0%,#6344E8 100%);color:#fff;border:none;border-radius:9px;padding:8px 16px;font-size:12px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(124,93,250,0.35);">Print / Save PDF</button>
        <button type="button" data-print-action="close" style="background:#2F2B4C;color:#F1F0F9;border:1px solid #48426E;border-radius:9px;padding:8px 13px;font-size:12px;font-weight:600;cursor:pointer;">Close</button>
      </div>
    </div>

    <div class="dz-print-sheet" style="width:100%;max-width:210mm;min-height:297mm;background:#FFFFFF;color:#0F172A;border-radius:10px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.42);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;display:flex;flex-direction:column;">
      <div style="height:5px;background:linear-gradient(90deg,#7C5DFA 0%,#20E370 100%);width:100%;"></div>
      <div style="padding:13mm 14mm 14mm;flex:1;display:flex;flex-direction:column;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;border-bottom:1.5px solid #E2E8F0;padding-bottom:14px;margin-bottom:14px;">
          <div style="display:flex;align-items:flex-start;gap:11px;">
            <div style="width:36px;height:36px;border-radius:9px;background:linear-gradient(135deg,#7C5DFA 0%,#5B3DF5 100%);color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;flex-shrink:0;">D</div>
            <div>
              <div style="font-size:9.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.1em;color:#7C5DFA;">Dizoora Property Management</div>
              <h1 style="margin:2px 0 3px;font-size:20px;font-weight:800;letter-spacing:-0.02em;color:#0F172A;">${escapeHtml(
                title
              )}</h1>
              ${
                subtitle
                  ? `<p style="font-size:11px;color:#64748B;margin:0;">${escapeHtml(subtitle)}</p>`
                  : ''
              }
            </div>
          </div>
          <div style="text-align:right;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:7px 11px;font-size:10px;color:#475569;white-space:nowrap;">
            <div><strong style="color:#0F172A;">Ref:</strong> ${docRef}</div>
            <div style="margin-top:2px;"><strong style="color:#0F172A;">Printed:</strong> ${escapeHtml(
              printedAt
            )}</div>
            <div style="margin-top:2px;"><strong style="color:#0F172A;">Records:</strong> ${
              rows.length
            }</div>
          </div>
        </div>

        ${metaHtml}
        ${summaryHtml}

        <div style="border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">
          <table style="width:100%;border-collapse:collapse;">
            <thead style="display:table-header-group;"><tr>${headerCells}</tr></thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>

        <div style="margin-top:auto;padding-top:16px;">
          <div style="border-top:1px solid #E2E8F0;padding-top:10px;display:flex;justify-content:space-between;align-items:center;font-size:9.5px;color:#64748B;">
            <span>Dizoora Property Management · Official A4 Financial Statement</span>
            <span>Ref ${docRef} · ${rows.length} Record${rows.length === 1 ? '' : 's'}</span>
          </div>
        </div>
      </div>
    </div>
  `

  const closePreview = () => {
    window.removeEventListener('keydown', onKeyDown)
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay)
  }
  const onKeyDown = (e) => {
    if (e.key === 'Escape') closePreview()
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closePreview()
  })
  overlay.querySelector('[data-print-action="close"]')?.addEventListener('click', closePreview)
  overlay.querySelector('[data-print-action="print"]')?.addEventListener('click', () => {
    window.print()
  })
  window.addEventListener('keydown', onKeyDown)

  document.body.appendChild(overlay)
}
