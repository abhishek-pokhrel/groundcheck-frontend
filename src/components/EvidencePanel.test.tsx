import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { claim, evidence } from '../test/fixtures'
import EvidencePanel from './EvidencePanel'

describe('EvidencePanel', () => {
  it('marks the passage that decided a supported label and dims the others', () => {
    const c = claim(0, 'Twenty days.', 0, 'supported', 0.97, [
      evidence(1, null, 0.97, 0.01, 0.02),
      evidence(2, null, 0.0, 0.02, 0.98),
    ])
    render(<EvidencePanel claim={c} total={1} />)
    expect(screen.getAllByText('Decides this label')).toHaveLength(1)
    expect(screen.getAllByText('Not used for this label')).toHaveLength(1)
  })

  it('uses contradiction to pick the deciding passage of a contradicted claim', () => {
    const c = claim(0, 'Ten days.', 0, 'contradicted', 0.94, [
      evidence(1, null, 0.1, 0.3, 0.6),
      evidence(2, null, 0.02, 0.04, 0.94),
    ])
    render(<EvidencePanel claim={c} total={1} />)
    const [decides] = screen.getAllByText('Decides this label')
    expect(decides.closest('li')).toHaveTextContent('Passage 2 text.')
  })

  it('shows no role notes for a not found claim', () => {
    const c = claim(0, 'Free lunch.', 0, 'not_found', 0.9, [evidence(1, null, 0.0, 0.9, 0.1)])
    render(<EvidencePanel claim={c} total={1} />)
    expect(screen.queryByText('Decides this label')).not.toBeInTheDocument()
    expect(screen.queryByText('Not used for this label')).not.toBeInTheDocument()
  })
})
