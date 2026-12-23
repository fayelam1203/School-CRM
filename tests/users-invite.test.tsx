import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { signInAsAdmin } from './auth-helpers'

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      text: async () => '',
      json: async () => ({ success: true }),
    }),
  )
})

function renderAt(path: string, signedIn = true) {
  if (signedIn) signInAsAdmin()
  window.history.pushState({}, 'users', path)
  return render(<App />)
}

describe('Users invite page', () => {
  it('sends signed-out visitors to the login page', () => {
    renderAt('/admin/users', false)
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByText('Filter users')).not.toBeInTheDocument()
  })

  it('matches the Users capture chrome and onboarding drawer', async () => {
    const user = userEvent.setup()
    renderAt('/admin/users')

    expect(screen.getByRole('link', { name: 'Back to Admin' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { name: 'Users' }).length).toBeGreaterThan(0)
    expect(screen.getAllByText('Manage CRM users, roles and account access.').length).toBeGreaterThan(0)
    expect(screen.getByText('Total Users')).toBeInTheDocument()
    expect(screen.getAllByText('Active').length).toBeGreaterThan(0)
    expect(screen.getByText('Awaiting Role')).toBeInTheDocument()
    expect(screen.getByText('Filter users')).toBeInTheDocument()
    expect(screen.getByLabelText('Filter users')).toBeInTheDocument()
    expect(screen.queryByText('Arthur Lam')).not.toBeInTheDocument()
    expect(screen.getByText('Elsa Lam')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Invite User' }))

    const drawer = screen.getByRole('dialog')
    expect(within(drawer).getAllByText('Invite User').length).toBeGreaterThan(0)
    expect(within(drawer).getByText('How to onboard a new team member')).toBeInTheDocument()
    expect(
      within(drawer).getByText(
        'Send them the sign-in URL. Ask them to sign up with their work email (password or Google).',
      ),
    ).toBeInTheDocument()
    expect(within(drawer).getByLabelText('Invitee password')).toBeInTheDocument()
    expect(within(drawer).getByLabelText('Login username')).toBeInTheDocument()
    expect(within(drawer).queryByLabelText('Edit CRM records')).not.toBeInTheDocument()
    expect(within(drawer).getByRole('link', { name: 'Roles & Permissions' })).toBeInTheDocument()
    expect(within(drawer).getByRole('button', { name: 'Got it' })).toBeInTheDocument()
  })

  it('invites a user with email login and password, then signs in', async () => {
    const user = userEvent.setup()
    renderAt('/admin/users')

    await user.click(screen.getByRole('button', { name: 'Invite User' }))
    await user.type(screen.getByLabelText('Invitee name'), 'Jordan Lee')
    await user.type(screen.getByLabelText('Invitee work email'), 'jordan.lee@zero2.hk')
    expect(screen.getByLabelText('Login username')).toHaveValue('jordan.lee@zero2.hk')
    await user.type(screen.getByLabelText('Invitee password'), 'JordanLee1')
    await user.click(screen.getByRole('button', { name: 'Send invite' }))

    expect(
      screen.getByText(
        'Jordan Lee is invited. Login username is jordan.lee@zero2.hk. Share the sign-in URL and the password you set so they can sign in.',
      ),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Got it' }))

    const row = screen.getByText('Jordan Lee').closest('tr')
    expect(row).not.toBeNull()
    expect(within(row as HTMLElement).getByText('invited')).toBeInTheDocument()
    expect(within(row as HTMLElement).getByText('Awaiting role')).toBeInTheDocument()

    await user.click(within(row as HTMLElement).getByRole('button', { name: 'View' }))
    expect(screen.getByText('Login username')).toBeInTheDocument()
    expect(screen.queryByText('Edit permission')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Close' }))

    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Email'), 'jordan.lee@zero2.hk')
    await user.type(screen.getByLabelText('Password'), 'JordanLee1')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByRole('heading', { name: 'Awaiting role' })).toBeInTheDocument()
  })

  it('lets a new person sign up, then sign in to awaiting role', async () => {
    const user = userEvent.setup()
    renderAt('/login', false)

    await user.click(screen.getByRole('link', { name: 'Sign up' }))
    expect(screen.getByRole('heading', { name: 'Sign up' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Full name'), 'Priya Wong')
    await user.type(screen.getByLabelText('Email'), 'priya.wong@zero2.hk')
    await user.type(screen.getByLabelText('Password'), 'PriyaWong1')
    await user.type(screen.getByLabelText('Confirm password'), 'PriyaWong1')
    await user.click(screen.getByRole('button', { name: 'Sign up' }))

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(
      screen.getByText(
        'Account created. Sign in with your email and password. CRM data stays locked until an admin assigns your role.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveValue('priya.wong@zero2.hk')

    await user.type(screen.getByLabelText('Password'), 'PriyaWong1')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByRole('heading', { name: 'Awaiting role' })).toBeInTheDocument()
  })

  it('lets a demo admin sign in and blocks a sales user from Admin', async () => {
    const user = userEvent.setup()
    renderAt('/', false)

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.queryByText(/Demo admin:/)).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('Email'), 'elsa@zero2.hk')
    await user.type(screen.getByLabelText('Password'), 'Zero2Demo1')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getAllByRole('heading', { name: 'Dashboard' }).length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    await user.type(screen.getByLabelText('Email'), 'sam.ho@zero2.hk')
    await user.type(screen.getByLabelText('Password'), 'Zero2Demo1')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getAllByRole('heading', { name: 'Dashboard' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
  })

  it('opens Roles & Permissions after admin login', async () => {
    const user = userEvent.setup()
    renderAt('/', false)

    await user.type(screen.getByLabelText('Email'), 'elsa@zero2.hk')
    await user.type(screen.getByLabelText('Password'), 'Zero2Demo1')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getAllByRole('heading', { name: 'Dashboard' }).length).toBeGreaterThan(0)

    await user.click(screen.getByRole('link', { name: 'Admin' }))
    expect(screen.getByRole('heading', { name: 'Roles & Permissions' })).toBeInTheDocument()
    await user.click(screen.getAllByRole('link', { name: 'Manage' })[1])
    expect(screen.getAllByRole('heading', { name: 'Roles & Permissions' }).length).toBeGreaterThan(0)
    expect(screen.getByText('Permission Matrix')).toBeInTheDocument()
  })
})
