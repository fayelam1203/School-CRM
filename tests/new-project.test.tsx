import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from '../src/App'
import { signInAsAdmin } from './auth-helpers'

function renderAt(path: string) {
  signInAsAdmin()
  window.history.pushState({}, 'new-project', path)
  return render(<App />)
}

describe('New Project form', () => {
  it('opens the create drawer from the Dashboard New Project button', async () => {
    const user = userEvent.setup()
    renderAt('/')

    await user.click(screen.getByRole('button', { name: 'New Project' }))

    expect(screen.getByRole('heading', { name: 'New Project' })).toBeInTheDocument()
    expect(screen.getByLabelText('Project name')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save project' })).toBeInTheDocument()
  })

  it('opens the create drawer from Pipeline New Project', async () => {
    const user = userEvent.setup()
    renderAt('/pipeline')

    await user.click(screen.getByRole('button', { name: 'New Project' }))

    expect(screen.getByRole('heading', { name: 'New Project' })).toBeInTheDocument()
    expect(screen.getByLabelText('Project name')).toBeInTheDocument()
    expect(screen.getByLabelText('School / client')).toBeInTheDocument()
  })

  it('saves a named project from the Pipeline create drawer', async () => {
    const user = userEvent.setup()
    renderAt('/pipeline')

    await user.click(screen.getByRole('button', { name: 'New Project' }))
    await user.type(screen.getByLabelText('Project name'), 'Harbour STEM kit')
    await user.click(screen.getByRole('button', { name: 'Save project' }))

    expect(screen.queryByRole('heading', { name: 'New Project' })).not.toBeInTheDocument()
    expect(screen.getByText('Harbour STEM kit')).toBeInTheDocument()
  })

  it('keeps Draft Projects New draft opening the same form fields', async () => {
    const user = userEvent.setup()
    renderAt('/draft-projects')

    await user.click(screen.getByRole('button', { name: 'New draft' }))

    expect(screen.getByLabelText('Project name')).toBeInTheDocument()
    expect(screen.getByLabelText('Tender milestones')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save project' })).toBeInTheDocument()
  })
})
