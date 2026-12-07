import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { claim } from '../test/fixtures'
import ClaimHighlighter from './ClaimHighlighter'

describe('ClaimHighlighter', () => {
  it('wraps claims and keeps the text between them', () => {
    const answer = 'Sure! Alpha is true. Also, beta holds.'
    const claims = [claim(0, 'Alpha is true.', 6, 'supported', 0.9), claim(1, 'beta holds.', 27, 'not_found', 0.6)]
    const { container } = render(<ClaimHighlighter answer={answer} claims={claims} selected={null} onSelect={() => {}} />)
    expect(container.textContent).toBe('Sure! 1Alpha is true. Also, 2beta holds.')
    expect(screen.getAllByRole('button')).toHaveLength(2)
  })

  it('offsets count code points, so emoji before a claim do not shift it', () => {
    const answer = '😀😀 Alpha is true.'
    const c = claim(0, 'Alpha is true.', 3, 'supported', 0.9)
    render(<ClaimHighlighter answer={answer} claims={[c]} selected={0} onSelect={() => {}} />)
    expect(screen.getByRole('button', { name: 'Claim 1, Supported: Alpha is true.' })).toBeInTheDocument()
  })

  it('reports clicks and marks the selected claim', async () => {
    const onSelect = vi.fn()
    const claims = [claim(0, 'Alpha is true.', 0, 'supported', 0.9), claim(1, 'Beta is true.', 15, 'contradicted', 0.9)]
    render(<ClaimHighlighter answer="Alpha is true. Beta is true." claims={claims} selected={1} onSelect={onSelect} />)
    expect(screen.getByRole('button', { name: /^Claim 2/ })).toHaveAttribute('aria-current', 'true')
    await userEvent.click(screen.getByRole('button', { name: /^Claim 1/ }))
    expect(onSelect).toHaveBeenCalledWith(0)
  })

  it('ignores overlapping or out-of-range offsets instead of crashing', () => {
    const claims = [claim(0, 'Alpha is true.', 0, 'supported', 0.9), { ...claim(1, 'x', 5, 'supported', 0.9), end_char: 999 }]
    const { container } = render(<ClaimHighlighter answer="Alpha is true." claims={claims} selected={null} onSelect={() => {}} />)
    expect(container.textContent).toBe('1Alpha is true.')
  })
})
