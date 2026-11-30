const THEME = {
  banner: '1E40AF',
  header: '2563EB',
  zebra: 'F1F5F9',
  border: 'CBD5E1',
  text: '0F172A',
  muted: '64748B',
}

const argb = (hex) => ({ argb: `FF${hex}` })
const fill = (hex: string): any => ({ type: 'pattern', pattern: 'solid', fgColor: argb(hex) })
const line = { style: 'thin', color: argb(THEME.border) }
const BORDER: any = { top: line, left: line, bottom: line, right: line }

function download(buffer, filename) {
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.xlsx`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

// columns: [{ header, value(row, index), width?, align?, style?(value, row) -> { color, fill, bold } }]
export async function exportToExcel({ filename, sheetName = 'Data', title, subtitle = [], columns, rows }) {
  const mod = await import('exceljs')
  const ExcelJS = mod.default ?? mod

  const wb = new ExcelJS.Workbook()
  wb.creator = 'IAMS'
  wb.created = new Date()

  const ws = wb.addWorksheet(sheetName, {
    pageSetup: { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  })
  const lastCol = columns.length
  columns.forEach((c, i) => (ws.getColumn(i + 1).width = c.width ?? 20))

  const banner = (text: string, { height, font, background }: { height: number; font: any; background?: string }) => {
    const row = ws.addRow([text])
    ws.mergeCells(row.number, 1, row.number, lastCol)
    row.height = height
    const cell = row.getCell(1)
    cell.font = font
    cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 }
    if (background) cell.fill = fill(background)
  }

  banner(title, {
    height: 36,
    background: THEME.banner,
    font: { name: 'Calibri', size: 16, bold: true, color: argb('FFFFFF') },
  })
  subtitle.forEach((text) =>
    banner(text, { height: 20, font: { name: 'Calibri', size: 10, color: argb(THEME.muted) } }),
  )
  ws.addRow([])

  const header = ws.addRow(columns.map((c) => c.header))
  header.height = 28
  header.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: argb('FFFFFF') }
    cell.fill = fill(THEME.header)
    cell.border = BORDER
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
  })

  rows.forEach((item, i) => {
    const row = ws.addRow(columns.map((c) => c.value(item, i)))
    row.eachCell({ includeEmpty: true }, (cell, n) => {
      const col = columns[n - 1]
      const custom = col.style?.(cell.value, item)

      cell.border = BORDER
      cell.alignment = { vertical: 'top', horizontal: col.align ?? 'left', wrapText: true, indent: col.align ? 0 : 1 }
      cell.font = { name: 'Calibri', size: 10, bold: !!custom?.bold, color: argb(custom?.color ?? THEME.text) }
      if (custom?.fill) cell.fill = fill(custom.fill)
      else if (i % 2) cell.fill = fill(THEME.zebra)
    })
  })

  ws.views = [{ state: 'frozen', ySplit: header.number, showGridLines: false }]
  ws.autoFilter = { from: { row: header.number, column: 1 }, to: { row: header.number, column: lastCol } }
  ws.pageSetup.printTitlesRow = `${header.number}:${header.number}`

  download(await wb.xlsx.writeBuffer(), filename)
}
