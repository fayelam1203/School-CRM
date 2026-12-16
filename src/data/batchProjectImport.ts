export type BatchProjectImportStatus = 'completed' | 'rolled back'

export interface BatchProjectImport {
  id: string
  importedAt: string
  fileName: string
  importedBy: string
  status: BatchProjectImportStatus
  rowCount: number
  progressDone: number
  progressTotal: number
  createdCount: number
  errorCount: number
}

export const SEED_BATCH_PROJECT_IMPORTS: BatchProjectImport[] = [
  {
    id: 'bpi-1',
    importedAt: '2026-07-31T15:46:04+08:00',
    fileName: 'projects-import-template (1).xlsx',
    importedBy: 'Leo Ng',
    status: 'completed',
    rowCount: 157,
    progressDone: 157,
    progressTotal: 157,
    createdCount: 157,
    errorCount: 0,
  },
  {
    id: 'bpi-2',
    importedAt: '2026-07-30T14:32:53+08:00',
    fileName: 'projects-import-template.xlsx',
    importedBy: 'Leo Ng',
    status: 'completed',
    rowCount: 1,
    progressDone: 1,
    progressTotal: 1,
    createdCount: 1,
    errorCount: 0,
  },
  {
    id: 'bpi-3',
    importedAt: '2026-07-30T14:02:55+08:00',
    fileName: 'csv-ok.csv',
    importedBy: 'Alice Ng',
    status: 'rolled back',
    rowCount: 2,
    progressDone: 2,
    progressTotal: 2,
    createdCount: 0,
    errorCount: 0,
  },
  {
    id: 'bpi-4',
    importedAt: '2026-07-30T14:01:09+08:00',
    fileName: 'filled.xlsx',
    importedBy: 'Alice Ng',
    status: 'rolled back',
    rowCount: 3,
    progressDone: 2,
    progressTotal: 2,
    createdCount: 0,
    errorCount: 0,
  },
  {
    id: 'bpi-5',
    importedAt: '2026-07-30T13:41:35+08:00',
    fileName: 'projects-qa.csv',
    importedBy: 'Alice Ng',
    status: 'rolled back',
    rowCount: 153,
    progressDone: 138,
    progressTotal: 138,
    createdCount: 0,
    errorCount: 0,
  },
]

export function formatBatchImportWhen(iso: string) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Hong_Kong',
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(new Date(iso))
}