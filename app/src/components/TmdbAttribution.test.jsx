// AI-assisted - see AI-USAGE.md #2
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import TmdbAttribution from './TmdbAttribution.jsx'

describe('TmdbAttribution', () => {
  it('shows the required notice with a link to TMDB', () => {
    render(<TmdbAttribution />)
    expect(
      screen.getByText(/uses the TMDB API but is not endorsed or certified by/i),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'TMDB' })).toHaveAttribute(
      'href',
      'https://www.themoviedb.org/',
    )
  })

  it('hides the logo if the image file is missing but keeps the notice', () => {
    render(<TmdbAttribution />)
    fireEvent.error(screen.getByAltText('TMDB logo'))
    expect(screen.queryByAltText('TMDB logo')).not.toBeInTheDocument()
    expect(screen.getByText(/not endorsed or certified/i)).toBeInTheDocument()
  })
})
