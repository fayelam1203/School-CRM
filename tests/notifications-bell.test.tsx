import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import App from '../src/App'
import { resetNotificationsStore } from '../src/hooks/useNotifications'
import { clearStorageKey } from '../src/utils/storage'
import { signInAsAdmin } from './auth-helpers'

afterEach(() => {
  cleanup()
  clearStorageKey('notifications')
  resetNotificationsStore()
})

describe('notifications bell', () => {
  it('opens the notifications panel and marks items read', async () => {
    const user = userEvent.setup()
    signInAsAdmin()
    window.history.pushState({}, 'test', '/')
    render(<App />)

    const bell = screen.getByRole('button', { name: 'Notifications' })
    await user.click(bell)

    const panel = screen.getByRole('dialog', { name: 'Notifications' })
    expect(within(panel).getByText('Pipeline reduction · Confirmed Lost')).toBeInTheDocument()
    expect(within(panel).getByRole('tab', { name: /Risk alerts/i })).toBeInTheDocument()

    await user.click(within(panel).getByText('Mark all read'))
    expect(within(panel).queryByText('Mark all read')).not.toBeInTheDocument()

    await user.keyboard('{Escape}')
    const bellAfter = screen.getByRole('button', { name: 'Notifications' })
    expect(within(bellAfter).queryByText('3')).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Notifications' })).not.toBeInTheDocument()
  })
})