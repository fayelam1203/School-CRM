import { describe, expect, it } from 'vitest'
import { DROPDOWN_CATEGORIES } from '../src/data/dropdownSettings'
import { PIPELINE_STAGES } from '../src/types'

/** Left-nav order from Admin Dropdown Settings reference. */
const REFERENCE_NAV = [
  'Project Stages',
  'QEF Types',
  'Districts',
  'School Types',
  'Activity Types',
  'Task Statuses',
  'Task Priorities',
  'Source Categories',
  'Tender Required Options',
] as const

/** Mandatory pipeline stages from technical.md / PIPELINE_STAGES. */
const REFERENCE_STAGES = [
  'Engaged',
  'Interested',
  'Verbally Confirmed',
  'Proposal Preparation',
  'Applied QEF',
  'QEF Approved, Awaiting Tender',
  'ZERO2 Submitted Tender',
  'ZERO2 Tender Appointed',
  'Commercially Confirmed / Won',
  'Onboarding / Live',
  'On Hold',
  'Lost',
] as const

describe('Admin Dropdown Settings reference labels', () => {
  it('keeps the nine left-nav categories in reference order', () => {
    expect(DROPDOWN_CATEGORIES.map((c) => c.name)).toEqual([...REFERENCE_NAV])
  })

  it('seeds Project Stages with the 12 mandatory pipeline stages', () => {
    const stages = DROPDOWN_CATEGORIES.find((c) => c.id === 'project-stages')
    expect(stages).toBeDefined()
    expect(stages?.values.map((v) => v.label)).toEqual([...REFERENCE_STAGES])
    expect([...PIPELINE_STAGES]).toEqual([...REFERENCE_STAGES])
    expect(stages?.values).toHaveLength(12)
  })
})
