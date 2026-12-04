import { ENTITIES } from '../../master/data/entities'
import { masterDataService } from '../../master/services/masterDataService'
import { faqService } from '../../faq/services/faqService'
import { userService } from '../../users/services/userService'

export type TrashItem = { id: string | number; title: string; subtitle: string; deletedAt: string }

export type TrashSource = {
  key: string
  label: string
  menu: string // menu permission: View = melihat, Edit = memulihkan, Delete = hapus permanen
  list: () => Promise<TrashItem[]>
  restore: (id: string | number) => Promise<unknown>
  purge: (id: string | number) => Promise<unknown>
}

const masterSource = (entity: string): TrashSource => ({
  key: `master:${entity}`,
  label: ENTITIES[entity].label,
  menu: 'master_data',
  list: () => masterDataService.listTrashed(entity),
  restore: (id) => masterDataService.restore(entity, String(id)),
  purge: (id) => masterDataService.purge(entity, String(id)),
})

// Fitur baru yang mendukung hapus lunak cukup ditambahkan di sini
export const TRASH_SOURCES: TrashSource[] = [
  ...Object.keys(ENTITIES).map(masterSource),
  {
    key: 'faq',
    label: 'FAQ',
    menu: 'faq',
    list: () => faqService.listTrashed(),
    restore: (id) => faqService.restore(String(id)),
    purge: (id) => faqService.purge(String(id)),
  },
  {
    key: 'user',
    label: 'User',
    menu: 'users',
    list: () => userService.listTrashed(),
    restore: (id) => userService.restore(id),
    purge: (id) => userService.purge(id),
  },
]

export const trashMenus = [...new Set(TRASH_SOURCES.map((s) => s.menu))]
export const sourceByKey = (key: string): TrashSource => TRASH_SOURCES.find((s) => s.key === key) as TrashSource
