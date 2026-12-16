const HKT = 'Asia/Hong_Kong'

export function hktParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: HKT,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  }).formatToParts(date)

  const pick = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? ''

  return {
    year: Number(pick('year')),
    month: Number(pick('month')),
    day: Number(pick('day')),
    weekday: pick('weekday'),
  }
}

export function hktTodayIso(date = new Date()) {
  const { year, month, day } = hktParts(date)
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function hktYearMonth(date = new Date()) {
  const { year, month } = hktParts(date)
  return `${year}-${String(month).padStart(2, '0')}`
}

export function parseIsoDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1, 4, 0, 0))
}

export function addDaysIso(iso: string, days: number) {
  const next = parseIsoDate(iso)
  next.setUTCDate(next.getUTCDate() + days)
  return next.toISOString().slice(0, 10)
}

/** Monday-start week covering the given HKT calendar day. */
export function startOfWeekMonday(iso: string) {
  const date = parseIsoDate(iso)
  const weekday = date.getUTCDay() // 0 Sun … 6 Sat
  const offset = weekday === 0 ? -6 : 1 - weekday
  return addDaysIso(iso, offset)
}

export function weekdaysMonFri(weekStartMonday: string) {
  return [0, 1, 2, 3, 4].map((i) => addDaysIso(weekStartMonday, i))
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

export function formatMonthLabel(yearMonth: string) {
  const [year, month] = yearMonth.split('-').map(Number)
  return `${MONTH_NAMES[(month ?? 1) - 1]} ${year}`
}

export function shiftYearMonth(yearMonth: string, delta: number) {
  const [year, month] = yearMonth.split('-').map(Number)
  const date = new Date(Date.UTC(year, (month ?? 1) - 1 + delta, 1))
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`
}

export function formatWeekRange(weekStartMonday: string) {
  const friday = addDaysIso(weekStartMonday, 4)
  const start = parseIsoDate(weekStartMonday)
  const end = parseIsoDate(friday)
  const startLabel = `${start.toLocaleString('en', { month: 'short', timeZone: 'UTC' })} ${start.getUTCDate()}`
  const endLabel =
    start.getUTCMonth() === end.getUTCMonth()
      ? `${end.getUTCDate()}, ${end.getUTCFullYear()}`
      : `${end.toLocaleString('en', { month: 'short', timeZone: 'UTC' })} ${end.getUTCDate()}, ${end.getUTCFullYear()}`
  return `${startLabel} – ${endLabel}`
}

export function formatDayHeading(iso: string) {
  return parseIsoDate(iso).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

export function monthBounds(yearMonth: string) {
  const [year, month] = yearMonth.split('-').map(Number)
  const start = `${year}-${String(month).padStart(2, '0')}-01`
  const last = new Date(Date.UTC(year, month ?? 1, 0)).getUTCDate()
  const end = `${year}-${String(month).padStart(2, '0')}-${String(last).padStart(2, '0')}`
  return { start, end }
}
