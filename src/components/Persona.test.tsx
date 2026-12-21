import {render, screen, cleanup} from '@testing-library/react'
import {afterEach, it, expect} from 'vitest'
import {Persona} from './Persona'
import {analyzeFiles} from '../lib/analysis'
import {insights} from '../lib/insights'

afterEach(cleanup)
it('uses local night boundaries and skips short plays', async () => {
  const rows = [22, 4, 5, 21, 23].map((h,i)=>({
    ts:new Date(2025,4,1,h).toISOString(), ms_played:i===4?29999:30000,
    spotify_track_uri:'spotify:track:test'+(i%2), master_metadata_album_artist_name:'Artist'+(i%2)
  }))
  const data=await analyzeFiles([{name:'Streaming_History_Audio_2025.json',bytes:new TextEncoder().encode(JSON.stringify(rows))}])
  const stats=insights(data,'2025')
  expect(stats.night).toBe(.5)
  expect(stats.diversity).toBe(.5)
  expect(stats.favourite).toBe(.5)
  expect(stats.discovery).toBeNull()
  const page=render(<Persona stats={stats} year="2025" chinese/>)
  expect(screen.getByText('记录不足')).toBeInTheDocument()
  expect(screen.getByRole('img').getAttribute('aria-label')).toContain('探索 —')
  page.rerender(<Persona stats={{...stats,plays:20,dated:20}} year="2025" chinese={false}/>)
  expect(screen.getByText('Night owl')).toBeInTheDocument()
})
