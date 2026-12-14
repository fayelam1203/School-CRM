import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '../src/App'

const ROUTES: Array<{ path: string; heading: string }> = [
  { path: '/', heading: 'Dashboard' },
  { path: '/pipeline', heading: 'Pipeline' },
  { path: '/quotations', heading: 'Quotations' },
  { path: '/clients', heading: 'Clients' },
  { path: '/cashflow-forecast', heading: 'Cashflow Forecast' },
  { path: '/admin/dropdowns', heading: 'Dropdown Settings' },
  { path: '/admin/users', heading: 'Users' },
  { path: '/admin/roles', heading: 'Roles & Permissions' },
]

function renderAt(path: string) {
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

  it('hides QEF Cashflow Forecast from the sidebar and redirects its URL', () => {
    const home = renderAt('/')

    expect(screen.getByRole('link', { name: 'Cashflow Forecast' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'QEF Cashflow Forecast' })).not.toBeInTheDocument()
    expect(screen.queryByText('QEF Cashflow Forecast')).not.toBeInTheDocument()
    home.unmount()

    renderAt('/qef-cashflow-forecast')

    expect(screen.getAllByRole('heading', { name: 'Cashflow Forecast' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('heading', { name: 'QEF Cashflow Forecast' })).not.toBeInTheDocument()
    expect(window.location.pathname).toBe('/cashflow-forecast')
  })

  it('shows Cashflow Forecast capture summary cards and forecast filters', () => {
    renderAt('/cashflow-forecast')

    for (const label of [
      'Expected this month',
      'Deposit expected this month',
      'Expected next 3 months',
      'A/R outstanding',
      'Overdue',
      'Received this month',
      'Unscheduled live quotation amount',
    ]) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0)
    }

    expect(screen.queryByRole('heading', { name: 'Assumption parameters' })).not.toBeInTheDocument()
    expect(screen.queryByText('Assumption parameters')).not.toBeInTheDocument()
    expect(screen.getByText('Rolling monthly cashflow')).toBeInTheDocument()
    expect(screen.queryByText(/Rolling monthly projection/i)).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Forecast filters' })).toBeInTheDocument()
    expect(screen.getByLabelText('School')).toBeInTheDocument()
    expect(screen.getByLabelText('Primary PIC')).toBeInTheDocument()
    expect(screen.getByLabelText('Stage')).toBeInTheDocument()
    expect(screen.getByLabelText('Quotation status')).toBeInTheDocument()
    expect(screen.getByLabelText('Payment type')).toBeInTheDocument()
    expect(screen.getByLabelText('Source')).toBeInTheDocument()
    expect(screen.getByLabelText('Horizon')).toBeInTheDocument()
    expect(screen.getByLabelText('Overdue only')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Reset/ }).length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: /Monthly summary CSV/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Detailed forecast CSV/ })).toBeInTheDocument()
    expect(screen.getByText('12 month window')).toBeInTheDocument()
    expect(screen.getAllByText('Expected Deposit').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Expected Other').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Invoiced A/R').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Actual Received').length).toBeGreaterThan(0)
    expect(screen.getByRole('columnheader', { name: 'Remaining Expected' })).toBeInTheDocument()
    expect(screen.getByRole('columnheader', { name: 'Open Invoices' })).toBeInTheDocument()
    expect(screen.getAllByText('Overdue').length).toBeGreaterThan(1)
    expect(screen.getAllByText(/HK\$204,340/).length).toBeGreaterThan(0)
    expect(screen.getByText(/HK\$4,460,100/)).toBeInTheDocument()
    expect(screen.queryByText('Closing cash trajectory')).not.toBeInTheDocument()
    expect(screen.queryByText('Assumption parameters')).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'QEF Cashflow Forecast' })).not.toBeInTheDocument()
  })
})
