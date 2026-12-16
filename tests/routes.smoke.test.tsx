import { cleanup, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { signInAsAdmin } from './auth-helpers'

const ROUTES: Array<{ path: string; heading: string }> = [
  { path: '/', heading: 'Dashboard' },
  { path: '/pipeline', heading: 'Pipeline' },
  { path: '/quotations', heading: 'Quotations' },
  { path: '/clients', heading: 'Clients' },
  { path: '/cashflow-forecast', heading: 'Cashflow Forecast' },
  { path: '/admin/dropdowns', heading: 'Dropdown Settings' },
  { path: '/admin/users', heading: 'Users' },
  { path: '/admin/roles', heading: 'Roles & Permissions' },
  { path: '/reports', heading: 'Reports' },
  { path: '/reports/weekly', heading: 'Weekly Activity' },
  { path: '/reports/monthly', heading: 'Monthly Pipeline' },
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

  it('shows Reports hub cards and capture layout on monthly/weekly pages', () => {
    cleanup()
    renderAt('/reports')
    for (const title of [
      'Weekly Activity',
      'Monthly Pipeline Movement',
      'Sales PIC Performance',
      'Export Report',
      'Lead Source Performance',
      'Cashflow Forecast',
    ]) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    }
    expect(
      screen.queryByRole('heading', { name: 'Cash Flow Forecast Based on QEF Submission' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'QEF Cashflow Forecast' })).not.toBeInTheDocument()
    expect(screen.getByText('Management reporting and exports.')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Open' })).toHaveLength(6)
    expect(
      [...document.querySelectorAll('a')].some((a) => a.getAttribute('href') === '/qef-cashflow-forecast'),
    ).toBe(false)

    cleanup()
    renderAt('/reports/monthly')
    expect(screen.getByText('Reporting period')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'This month' })).toBeInTheDocument()
    expect(screen.getByText('Hong Kong Time')).toBeInTheDocument()
    expect(screen.getByText('Projects created')).toBeInTheDocument()
    expect(screen.getAllByText('QEF submissions').length).toBeGreaterThan(0)
    expect(screen.getAllByText('QEF approvals').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Commercially won').length).toBeGreaterThan(0)
    expect(screen.getByText('Project status summary')).toBeInTheDocument()
    expect(screen.getByText('Stage')).toBeInTheDocument()
    expect(screen.getByText('Count')).toBeInTheDocument()
    expect(screen.getByText('Expected')).toBeInTheDocument()
    expect(screen.getAllByText('QEF').length).toBeGreaterThan(0)
    expect(screen.getByText('Confirmed')).toBeInTheDocument()
    expect(screen.getByText('Milestones this month')).toBeInTheDocument()
    expect(screen.getByText('New leads')).toBeInTheDocument()
    const captureStages = [
      'Applied QEF',
      'Engaged',
      'Interested',
      'Lost',
      'On Hold',
      'Onboarding / Live',
      'Proposal Preparation',
      'QEF Approved, Awaiting Tender',
      'Verbally Confirmed',
      'ZERO2 Submitted Tender',
      'ZERO2 Tender Appointed',
    ]
    const monthlyStageCells = [...document.querySelectorAll('table tbody tr td:first-child')].map(
      (cell) => cell.textContent,
    )
    expect(monthlyStageCells).toEqual(captureStages)
    expect(screen.queryByText('Commercially Confirmed / Won')).not.toBeInTheDocument()

    cleanup()
    renderAt('/')
    expect(screen.getByRole('heading', { name: 'Projects by Stage' })).toBeInTheDocument()
    expect(screen.getByText('Current project distribution across the pipeline')).toBeInTheDocument()
    const dashboardStages = [...document.querySelectorAll('span.truncate.text-slate-600')].map(
      (el) => el.textContent,
    )
    expect(dashboardStages).toEqual(captureStages)

    cleanup()
    renderAt('/reports/weekly')
    expect(screen.getByRole('button', { name: 'This week' })).toBeInTheDocument()
    expect(screen.getByText('Primary PIC')).toBeInTheDocument()
    expect(screen.getByText('Events by day')).toBeInTheDocument()
    expect(screen.getByText('Monday to Friday activity in Hong Kong time')).toBeInTheDocument()
    expect(screen.getAllByText('Tasks created').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Tasks completed').length).toBeGreaterThan(0)
    expect(screen.getByText('Projects created this week')).toBeInTheDocument()
    expect(screen.getAllByText(/Opps created:/).length).toBe(5)

    cleanup()
    renderAt('/reports/sales')
    expect(screen.getAllByRole('heading', { name: 'Sales PIC Performance' }).length).toBeGreaterThan(0)
    expect(screen.getByText('Time view')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'monthly' })).toBeInTheDocument()
    expect(screen.getByText('Period')).toBeInTheDocument()
    expect(screen.getByLabelText('Primary PIC')).toBeInTheDocument()
    expect(screen.getByText('Stage')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Overview' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Schools & Projects' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Meetings' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cash Collected' })).toBeInTheDocument()
    expect(screen.getAllByText('New Leads').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Total Meetings').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Actual Cash Collected').length).toBeGreaterThan(0)
    expect(screen.getByText('Performance trend')).toBeInTheDocument()
    expect(screen.getByText('Performance by PIC')).toBeInTheDocument()
    expect(screen.getByText('Follow-up Health')).toBeInTheDocument()
    expect(screen.getAllByText('Alex Ng').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Betty Ho').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Chris Lam').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Elsa Lam').length).toBeGreaterThan(0)

    cleanup()
    renderAt('/reports/lead-source')
    expect(screen.getAllByRole('heading', { name: 'Lead Source Performance' }).length).toBeGreaterThan(0)
    expect(screen.getByText('Timeframe')).toBeInTheDocument()
    expect(screen.getByLabelText('Timeframe')).toBeInTheDocument()
    expect(screen.getByLabelText('Lead date from')).toBeInTheDocument()
    expect(screen.getByLabelText('Lead date to')).toBeInTheDocument()
    expect(screen.getByLabelText('Lead Source')).toBeInTheDocument()
    expect(screen.getByLabelText('Projects')).toBeInTheDocument()
    expect(screen.getByText('Projects / Leads')).toBeInTheDocument()
    expect(screen.getByText('Lead Source specified')).toBeInTheDocument()
    expect(screen.getAllByText('Not Yet Specified').length).toBeGreaterThan(0)
    expect(screen.getByText('Projects by Lead Source')).toBeInTheDocument()
    expect(screen.getByText('ZERO2 Event Performance')).toBeInTheDocument()
    expect(screen.getByText('15-JAN-26 Luncheon - 01-2026')).toBeInTheDocument()
    expect(screen.queryByText('Arthur Lam')).not.toBeInTheDocument()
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
