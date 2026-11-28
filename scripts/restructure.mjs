import fs from 'node:fs'
import path from 'node:path'

const SRC = 'src'
const APPLY = process.argv.includes('--apply')
const TEXT_EXT = new Set(['.vue', '.js', '.ts', '.jsx', '.tsx', '.mjs', '.cjs'])
const RESOLVE_EXT = ['.js', '.ts', '.vue', '.jsx', '.tsx', '.mjs', '.json']
const IMPORT_RE = /((?:\bfrom|\bimport)\s*\(?\s*)(['"])((?:\.{1,2}\/|@\/)[^'"\n]*)\2/g
const WATCHED_DIRS = ['components', 'pages', 'services', 'stores', 'composables', 'utils', 'data', 'layouts']

const M = 'src/views'
const S = 'src/shared'

// Prefix rules, first match wins. A trailing "." matches any extension.
const RULES = [
  ['src/components/ui/', `${S}/components/ui/`],
  ['src/components/layout/', 'src/layouts/components/'],
  ['src/components/settings/', `${M}/settings/components/`],
  ['src/components/approval/', `${M}/approval/components/`],
  ['src/components/intern/ReportView.', `${M}/report/components/ReportView.`],
  ['src/components/intern/LeaveTypePicker.', `${M}/leave/components/LeaveTypePicker.`],
  ['src/components/intern/LeaveTypeBadge.', `${M}/leave/components/LeaveTypeBadge.`],
  ['src/components/intern/', `${M}/intern/components/`],

  ['src/layouts/InternLayout.', `${M}/intern/layouts/InternLayout.`],
  ['src/layouts/InternMobileLayout.', `${M}/intern/layouts/InternMobileLayout.`],
  ['src/layouts/InternDesktopLayout.', `${M}/intern/layouts/InternDesktopLayout.`],

  ['src/pages/intern/', `${M}/intern/pages/`],
  ['src/pages/auth/', `${M}/auth/pages/`],
  ['src/pages/dashboard/', `${M}/dashboard/pages/`],
  ['src/pages/attendance/', `${M}/attendance/pages/`],
  ['src/pages/users/', `${M}/users/pages/`],
  ['src/pages/approval/', `${M}/approval/pages/`],
  ['src/pages/report/', `${M}/report/pages/`],
  ['src/pages/faq/', `${M}/faq/pages/`],
  ['src/pages/notification/', `${M}/notification/pages/`],
  ['src/pages/settings/', `${M}/settings/pages/`],

  ['src/services/api.', `${S}/services/api.`],
  ['src/services/authService.', `${M}/auth/services/authService.`],
  ['src/services/myAttendanceService.', `${M}/intern/services/myAttendanceService.`],
  ['src/services/leaveService.', `${M}/leave/services/leaveService.`],
  ['src/services/notificationService.', `${M}/notification/services/notificationService.`],
  ['src/services/approvalService.', `${M}/approval/services/approvalService.`],
  ['src/services/faqService.', `${M}/faq/services/faqService.`],
  ['src/services/reportService.', `${M}/report/services/reportService.`],
  ['src/services/userService.', `${M}/users/services/userService.`],
  ['src/services/attendanceService.', `${M}/attendance/services/attendanceService.`],
  ['src/services/dashboardService.', `${M}/dashboard/services/dashboardService.`],

  ['src/stores/auth.', `${M}/auth/store/auth.`],

  ['src/data/roles.', `${M}/auth/data/roles.`],
  ['src/data/masterData.', `${M}/auth/data/masterData.`],
  ['src/data/permissions.', `${M}/settings/data/permissions.`],
  ['src/data/roleMeta.', `${M}/settings/data/roleMeta.`],
  ['src/data/leaveTypes.', `${M}/leave/data/leaveTypes.`],
  ['src/data/menuData.', `${S}/config/menuData.`],

  ['src/composables/useLayoutMode.', `${M}/intern/composables/useLayoutMode.`],
  ['src/composables/useNow.', `${M}/intern/composables/useNow.`],
  ['src/composables/useAttendance.', `${M}/intern/composables/useAttendance.`],
  ['src/composables/usePermission.', `${M}/settings/composables/usePermission.`],
  ['src/composables/usePagination.', `${S}/composables/usePagination.`],

  ['src/utils/format.', `${S}/utils/format.`],
  ['src/utils/datetime.', `${S}/utils/datetime.`],
  ['src/utils/dateRange.', `${S}/utils/dateRange.`],
  ['src/utils/exportExcel.', `${S}/utils/exportExcel.`],
  ['src/utils/reportExport.', `${M}/report/utils/reportExport.`],
  ['src/utils/report.', `${M}/report/utils/report.`],
]

const mapPath = (p) => {
  const rule = RULES.find(([from]) => p.startsWith(from))
  return rule ? rule[1] + p.slice(rule[0].length) : p
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.posix.join(dir, e.name)
    return e.isDirectory() ? walk(full) : [full]
  })
}

const files = walk(SRC)
const fileSet = new Set(files)
const unresolved = []
let rewrittenCount = 0

const owners = new Map()
for (const f of files) {
  const next = mapPath(f)
  if (owners.has(next)) {
    console.error(`Bentrok: ${owners.get(next)} dan ${f} sama-sama menuju ${next}`)
    process.exit(1)
  }
  owners.set(next, f)
}

function resolveSpec(from, spec) {
  const base = spec.startsWith('@/')
    ? path.posix.join(SRC, spec.slice(2))
    : path.posix.join(path.posix.dirname(from), spec)

  if (fileSet.has(base)) return { file: base, kind: 'exact' }
  for (const e of RESOLVE_EXT) if (fileSet.has(base + e)) return { file: base + e, kind: 'ext' }
  for (const e of RESOLVE_EXT) if (fileSet.has(`${base}/index${e}`)) return { file: `${base}/index${e}`, kind: 'index' }
  return null
}

function rewrite(oldFile, source) {
  const newFile = mapPath(oldFile)

  return source.replace(IMPORT_RE, (match, head, quote, spec) => {
    const hit = resolveSpec(oldFile, spec)
    if (!hit) {
      unresolved.push(`${oldFile}: ${spec}`)
      return match
    }

    let target = mapPath(hit.file)
    if (hit.kind === 'ext') target = target.slice(0, target.length - path.posix.extname(target).length)
    if (hit.kind === 'index') target = path.posix.dirname(target)

    let next
    if (spec.startsWith('@/')) {
      next = `@/${path.posix.relative(SRC, target)}`
    } else {
      next = path.posix.relative(path.posix.dirname(newFile), target) || '.'
      if (!next.startsWith('.')) next = `./${next}`
    }

    if (next === spec) return match
    rewrittenCount++
    return head + quote + next + quote
  })
}

const moves = files.map((f) => [f, mapPath(f)]).filter(([a, b]) => a !== b)
const stayed = files.filter((f) => mapPath(f) === f && WATCHED_DIRS.some((d) => f.startsWith(`${SRC}/${d}/`)))

const outputs = new Map()
for (const f of files) {
  const next = mapPath(f)
  const isText = TEXT_EXT.has(path.posix.extname(f))
  const raw = fs.readFileSync(f)
  if (!isText) {
    if (next !== f) outputs.set(next, raw)
    continue
  }
  const text = raw.toString('utf8')
  const updated = rewrite(f, text)
  if (next !== f || updated !== text) outputs.set(next, updated)
}

console.log(`\nFile dipindah   : ${moves.length}`)
console.log(`Import diperbarui: ${rewrittenCount}`)
for (const [from, to] of moves) console.log(`  ${from}\n    -> ${to}`)

if (stayed.length) {
  console.log('\nFile ini tidak cocok aturan mana pun, tetap di tempatnya (import-nya tetap diperbaiki):')
  stayed.forEach((f) => console.log(`  ${f}`))
}
if (unresolved.length) {
  console.log('\nImport yang tidak ketemu filenya (dibiarkan, cek manual):')
  unresolved.forEach((u) => console.log(`  ${u}`))
}

if (!APPLY) {
  console.log('\nDry run, belum ada file yang berubah. Jalankan: node scripts/restructure.mjs --apply')
  process.exit(0)
}

for (const [from] of moves) fs.unlinkSync(from)
for (const [file, content] of outputs) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
}

function removeEmptyDirs(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) removeEmptyDirs(path.join(dir, e.name))
  }
  if (dir !== SRC && fs.readdirSync(dir).length === 0) fs.rmdirSync(dir)
}
removeEmptyDirs(SRC)

const broken = []
for (const f of walk(SRC).filter((x) => TEXT_EXT.has(path.posix.extname(x)))) {
  const text = fs.readFileSync(f, 'utf8')
  for (const [, , , spec] of text.matchAll(IMPORT_RE)) {
    const base = spec.startsWith('@/') ? path.posix.join(SRC, spec.slice(2)) : path.posix.join(path.posix.dirname(f), spec)
    const found = fs.existsSync(base) && fs.statSync(base).isFile()
      || RESOLVE_EXT.some((e) => fs.existsSync(base + e) || fs.existsSync(`${base}/index${e}`))
    if (!found) broken.push(`${f}: ${spec}`)
  }
}

console.log(`\nSelesai. ${moves.length} file dipindah, ${rewrittenCount} import diperbarui.`)
if (broken.length) {
  console.log('Import yang masih rusak:')
  broken.forEach((b) => console.log(`  ${b}`))
} else {
  console.log('Semua import terverifikasi ada filenya.')
}
