import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { signInAsAdmin } from './auth-helpers'

const ROUTES: Array<{ path: string; heading: string }> = [
  { path: '/', heading: 'Dashboard' },
  { path: '/pipeline', heading: 'Pipeline' },
  { path: '/quotations', heading: 'Quotations' },
  { path: '/clients', heading: 'Clients' },
  { path: '/admin/dropdowns', heading: 'Dropdown Settings' },
  { path: '/admin/users', heading: 'Users' },
  { path: '/admin/roles', heading: 'Roles & Permissions' },
]

function renderAt(path: string) {
  signInAsAdmin()
  window.history.pushState({}, 'smoke', path)
  return render(<App />)
}

describe('route smoke', () => {
  it.each(ROUTES)('renders $path without crash', ({ path, heading }) => {
    const errors: unknown[][] = []
    const spy = vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args)
    })

    renderAt(path)

    expect(screen.getAllByRole('heading', { name: heading }).length).toBeGreaterThan(0)
    const crash = errors.filter((args) =>
      args.some(
        (arg) =>
          typeof arg === 'string' &&
          /error boundary|uncaught|is not defined|cannot read/i.test(arg),
      ),
    )
    expect(crash).toEqual([])
    spy.mockRestore()
  })

  it('shows Dropdown Settings left nav and all 12 project stages', () => {
    renderAt('/admin/dropdowns')

    const nav = screen.getByRole('navigation', { name: 'Dropdown categories' })
    const expectedNav = [
      'Project Stages',
      'QEF Types',
      'Districts',
      'School Types',
      'Activity Types',
      'Task Statuses',
      'Task Priorities',
      'Source Categories',
      'Tender Required Options',
    ]
    for (const name of expectedNav) {
      expect(nav).toHaveTextContent(name)
    }

    expect(screen.getByRole('heading', { name: 'Project Stages' })).toBeInTheDocument()
    expect(screen.getByText('12 total')).toBeInTheDocument()
    for (const stage of [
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
    ]) {
      expect(screen.getByText(stage)).toBeInTheDocument()
    }
  })
})
