import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ListSkeleton, PageSkeleton } from './Skeleton'

describe('Skeleton', () => {
  it('announces what is loading to screen readers', () => {
    render(<ListSkeleton label="Loading your checks…" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading your checks…')
  })

  it('renders the page placeholder with a label', () => {
    render(<PageSkeleton label="Loading result…" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading result…')
  })
})
