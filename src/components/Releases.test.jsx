import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent, within, waitFor, waitForElementToBeRemoved } from '../test/render'
import Releases from './Releases'
import { RELEASES } from '../data/releases'

const cards = () => within(screen.getAllByRole('list')[0]).getAllByRole('button')

describe('Releases', () => {
  it('shows the newest releases first and reveals the rest on demand', () => {
    render(<Releases />)
    expect(cards()).toHaveLength(9)
    expect(cards()[0]).toHaveTextContent(RELEASES[0].title)

    fireEvent.click(screen.getByRole('button', { name: `Show all ${RELEASES.length} releases` }))
    expect(cards()).toHaveLength(RELEASES.length)
    expect(screen.queryByRole('button', { name: /show all/i })).toBeNull()
  })

  it('filters the catalogue by artist', () => {
    render(<Releases />)
    const sab = screen.getByRole('button', { name: 'SAB' })
    fireEvent.click(sab)

    expect(sab).toHaveAttribute('aria-pressed', 'true')
    const expected = RELEASES.filter((r) => r.artist === 'SAB')
    expect(cards()).toHaveLength(expected.length)
    cards().forEach((card) => expect(card).toHaveTextContent('SAB'))
    expect(screen.getByText(`${expected.length} releases`)).toBeInTheDocument()
  })

  it('plays a SoundCloud release in the SoundCloud player, not Spotify', () => {
    render(<Releases />)
    fireEvent.click(screen.getByRole('button', { name: /show all/i }))
    fireEvent.click(screen.getByRole('button', { name: /^Still Doing Me \(EP\)/ }))

    const dialog = screen.getByRole('dialog', { name: 'Still Doing Me (EP)' })
    expect(within(dialog).getByRole('link', { name: /open in soundcloud/i })).toHaveAttribute(
      'href',
      'https://soundcloud.com/sabelomoloi07/sets/still-doing-me-ep',
    )
    expect(within(dialog).queryByRole('link', { name: /open in spotify/i })).toBeNull()

    fireEvent.click(within(dialog).getByRole('button', { name: /play still doing me \(ep\) on soundcloud/i }))
    expect(dialog.querySelector('iframe').src).toMatch(/^https:\/\/w\.soundcloud\.com\/player\/\?url=https%3A%2F%2Fsoundcloud\.com%2Fsabelomoloi07%2Fsets%2Fstill-doing-me-ep/)
  })

  it('opens release details in a dialog and returns focus when closed with Escape', async () => {
    render(<Releases />)
    const card = cards()[0]
    card.focus()
    fireEvent.click(card)

    const dialog = screen.getByRole('dialog', { name: RELEASES[0].title })
    expect(within(dialog).getByRole('link', { name: /open in spotify/i })).toHaveAttribute(
      'href',
      RELEASES[0].links[0].href
    )

    fireEvent.keyDown(document, { key: 'Escape' })
    await waitForElementToBeRemoved(dialog)
    // Focus goes back in the modal's unmount cleanup, which React can run just
    // after the dialog leaves the DOM.
    await waitFor(() => expect(card).toHaveFocus())
  })

  it('only loads a streaming player after the visitor asks for it', () => {
    render(<Releases />)
    expect(document.querySelector('iframe')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /play abafana belokishi: the playlist/i }))
    const iframe = document.querySelector('iframe')
    expect(iframe).toHaveAttribute('src', expect.stringContaining('open.spotify.com/embed/playlist'))
  })

  it('switches streaming platforms with the tab list', () => {
    render(<Releases />)
    const tabs = screen.getByRole('tablist', { name: /streaming platform/i })
    fireEvent.click(within(tabs).getByRole('tab', { name: /soundcloud/i }))
    expect(within(tabs).getByRole('tab', { name: /soundcloud/i })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('link', { name: /open assign on soundcloud/i })).toHaveAttribute('href', 'https://soundcloud.com/sabelomoloi07')
  })

  it('offers more from the same artist and swaps the sleeve in place', () => {
    // The newest release by an artist with more than one, so there is more to offer.
    const first = RELEASES.find((r) => RELEASES.some((o) => o !== r && o.artist === r.artist))
    render(<Releases />)
    fireEvent.click(cards().find((c) => c.textContent.includes(first.title)))
    const dialog = screen.getByRole('dialog', { name: first.title })

    const next = RELEASES.find((r) => r.artist === first.artist && r !== first)
    const more = within(dialog).getByRole('region', { name: `More from ${first.artist}` })
    fireEvent.click(within(more).getByRole('button', { name: new RegExp(next.title) }))

    const swapped = screen.getByRole('dialog', { name: next.title })
    expect(within(swapped).getByRole('heading', { name: next.title })).toBeInTheDocument()
    expect(within(swapped).getByRole('link', { name: /open in spotify/i })).toHaveAttribute('href', next.links[0].href)
    // The record being shown is not offered again underneath itself.
    const list = within(swapped).getByRole('region', { name: `More from ${next.artist}` })
    expect(within(list).queryByRole('button', { name: new RegExp(`^${next.title}`) })).toBeNull()
  })
})
