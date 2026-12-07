import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { makeAuth, renderWithAuth } from '../test/auth'
import Layout from './Layout'

function app() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/checks/new" element={<p>New check page</p>} />
        <Route path="/history" element={<p>History page</p>} />
        <Route path="/documents" element={<p>Library page</p>} />
      </Route>
    </Routes>
  )
}

describe('Layout', () => {
  it('has the three destinations and marks the current one', () => {
    renderWithAuth(app(), makeAuth(), '/history')
    const nav = screen.getAllByRole('navigation', { name: 'Main' })[0]
    const links = within(nav).getAllByRole('link')
    expect(links.map((l) => l.textContent)).toEqual(['New check', 'Library', 'History'])
    expect(within(nav).getByRole('link', { name: 'History' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Library' })).not.toHaveAttribute('aria-current')
    expect(screen.getByText('History page')).toBeInTheDocument()
  })

  it('shows who is logged in and logs out', async () => {
    const auth = makeAuth()
    renderWithAuth(app(), auth, '/history')
    expect(screen.getAllByText('priya@northwind.com')[0]).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Log out' })[0])
    expect(auth.signOut).toHaveBeenCalled()
  })

  it('mobile menu toggles open and closes after choosing a page', async () => {
    renderWithAuth(app(), makeAuth(), '/checks/new')
    const menu = screen.getByRole('button', { name: 'Menu' })
    expect(menu).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById('mobile-nav')).toBeNull()
    await userEvent.click(menu)
    expect(menu).toHaveAttribute('aria-expanded', 'true')
    const mobile = document.getElementById('mobile-nav') as HTMLElement
    await userEvent.click(within(mobile).getByRole('link', { name: 'Library' }))
    expect(screen.getByText('Library page')).toBeInTheDocument()
    expect(document.getElementById('mobile-nav')).toBeNull()
  })
})
