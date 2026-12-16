import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AdminProvider } from '../src/context/AdminContext'
import { AuthProvider } from '../src/context/AuthContext'
import { DataProvider } from '../src/context/DataContext'
import { NewProjectProvider } from '../src/context/NewProjectProvider'
import { BatchProjectUploadPage } from '../src/pages/admin/BatchProjectUploadPage'
import { ServiceItemsPage } from '../src/pages/admin/ServiceItemsPage'
import { TermsTemplatesPage } from '../src/pages/admin/TermsTemplatesPage'
import { QuotationTemplatesPage } from '../src/pages/admin/QuotationTemplatesPage'
import { QefTemplatesPage } from '../src/pages/admin/QefTemplatesPage'
import { signInAsAdmin } from './auth-helpers'

function renderAdminPage(path: string, page: ReactNode) {
  signInAsAdmin()
  return render(
    <DataProvider>
      <AdminProvider>
        <AuthProvider>
          <NewProjectProvider>
            <MemoryRouter initialEntries={[path]}>
              <Routes>
                <Route path={path} element={page} />
              </Routes>
            </MemoryRouter>
          </NewProjectProvider>
        </AuthProvider>
      </AdminProvider>
    </DataProvider>,
  )
}

describe('admin batch/service/terms/quotation/qef pages', () => {
  it('shows batch import history and roll back', async () => {
    const user = userEvent.setup()
    renderAdminPage('/admin/batch-project-upload', <BatchProjectUploadPage />)
    expect(screen.getByRole('heading', { name: 'Batch Project upload' })).toBeInTheDocument()
    expect(screen.getByText('projects-import-template (1).xlsx')).toBeInTheDocument()
    expect(screen.getAllByText('Leo Ng').length).toBeGreaterThan(0)
    await user.click(screen.getAllByRole('button', { name: 'Roll back' })[0])
    expect(screen.getAllByText('rolled back').length).toBeGreaterThan(0)
  })

  it('opens Add Service Item drawer', async () => {
    const user = userEvent.setup()
    renderAdminPage('/admin/service-items', <ServiceItemsPage />)
    expect(screen.getByRole('heading', { name: 'Service Item Master' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add Service Item' }))
    expect(screen.getByRole('heading', { name: 'Add Service Item' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Kindergarten' })).toBeInTheDocument()
  })

  it('opens New terms template drawer', async () => {
    const user = userEvent.setup()
    renderAdminPage('/admin/terms-templates', <TermsTemplatesPage />)
    await user.click(screen.getByRole('button', { name: 'Add terms Template' }))
    expect(screen.getAllByRole('heading', { name: 'New terms template' }).length).toBeGreaterThan(0)
    expect(screen.getByLabelText('Payment terms (Chinese)')).toBeInTheDocument()
  })

  it('opens New template modal', async () => {
    const user = userEvent.setup()
    renderAdminPage('/admin/quotation-templates', <QuotationTemplatesPage />)
    await user.click(screen.getByRole('button', { name: 'New template' }))
    expect(screen.getByRole('heading', { name: 'New template' })).toBeInTheDocument()
    expect(screen.getByLabelText('Template name')).toBeInTheDocument()
  })

  it('opens New QEF template drawer', async () => {
    const user = userEvent.setup()
    renderAdminPage('/admin/qef-templates', <QefTemplatesPage />)
    await user.click(screen.getByRole('button', { name: 'New QEF template' }))
    expect(screen.getAllByRole('heading', { name: 'New QEF template' }).length).toBeGreaterThan(0)
    expect(screen.getByLabelText('School sector')).toBeInTheDocument()
  })
})