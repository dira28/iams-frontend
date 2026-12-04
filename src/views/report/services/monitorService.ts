import { simulate } from '../../../shared/services/api'
import { toISODate } from '../../../shared/utils/format'
import { authService } from '../../auth/services/authService'
import { leaveService } from '../../leave/services/leaveService'
import { peekToday } from '../../intern/services/myAttendanceService'
import { DEMO_ROWS } from '../data/demoMonitorRows'
import type { TodayRow } from '../types'

export type { TodayRow } from '../types'

// Sample rows are only mixed in while developing; set to false to hide them
const SHOW_DEMO = import.meta.env.DEV

// Account typing lives in authService; only these fields are read here
type AccountLike = { nim?: string; name: string; school?: string; position?: string }

export const monitorService = {
  // Today's attendance state of every approved intern
  async getToday(): Promise<TodayRow[]> {
    const today = toISODate()
    const accounts = authService.listInterns({ status: 'Disetujui' }) as unknown as AccountLike[]
    const leaves = await leaveService.getRequests()
    const onLeave = new Set(
      leaves.filter((l) => l.status === 'Disetujui' && l.startDate <= today && today <= l.endDate).map((l) => l.nim),
    )

    const rows = accounts
      .filter((a) => a.nim)
      .map((a) => ({
        nim: a.nim as string,
        name: a.name,
        school: a.school ?? '',
        position: a.position ?? '',
        ...peekToday(a.nim as string),
        onLeave: onLeave.has(a.nim as string),
      }))
    return simulate(SHOW_DEMO ? [...rows, ...DEMO_ROWS] : rows)
  },
}
