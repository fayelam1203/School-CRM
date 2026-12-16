import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../src/App'
import { signInAsAdmin } from './auth-helpers'

describe('sidebar scroll', () => {
  it('keeps the main nav scroll position after choosing another page', async () => {
    const user = userEvent.setup()
    signInAsAdmin()
    window.history.pushState({}, 'sidebar-scroll', '/clients')
    render(<App />)

    const nav = screen.getByRole('navigation', { name: 'Main navigation' })
    nav.scrollTop = 180
    const sidebar = nav.closest('aside')
    expect(sidebar).not.toBeNull()

    await user.click(screen.getByRole('link', { name: 'Operation Calendar' }))

    expect(screen.getAllByRole('heading', { name: 'Operation Calendar' }).length).toBeGreaterThan(0)
    const navAfter = screen.getByRole('navigation', { name: 'Main navigation' })
    expect(navAfter).toBe(nav)
    expect(navAfter.closest('aside')).toBe(sidebar)
    expect(navAfter.scrollTop).toBe(180)
  })
})
