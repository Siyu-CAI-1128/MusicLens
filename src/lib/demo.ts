const catalogue = [
  ['Luna Vale', 'After Midnight', 'Slow Orbit', 'Paper Moon'],
  ['海岸电台', '晚风', '候车室', '四月的雨'],
  ['Amber Field', 'Amber Glass', 'First Train', 'Almost Home'],
  ['North Arcade', 'Half Light', 'Parallel', 'Overpass'],
  ['白日航线', '潮汐', '日落之前', '远山'],
  ['Echo District', 'Static', 'Open Windows', 'Blue Signal'],
  ['Velvet Lake', 'Gravity', 'Room 19', 'Crossfade'],
  ['Indigo Park', 'Silver Street', 'Drift', 'Horizon'],
]

export function demoFiles() {
  let seed = 2026
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  return [2024, 2025].map(year => {
    const records = []
    for (let month = 0; month < 12; month++) {
      for (let day = 1; day <= 28; day++) {
        if (random() < 0.18) continue
        const hour = random() < 0.55 ? 22 : Math.floor(random() * 15) + 6
        const length = Math.floor(3 + random() * (8 + month % 5 * 5))
        for (let i = 0; i < length; i++) {
          const artist = random() < .38 ? (month + year) % 5 : Math.floor(random() * (year === 2024 ? 5 : 8))
          const song = 1 + Math.floor(random() * 3)
          const skipped = random() < .12
          records.push({
            ts: new Date(year, month, day, hour, i * 4).toISOString(),
            spotify_track_uri: 'spotify:track:Demo' + artist + song,
            master_metadata_album_artist_name: catalogue[artist][0],
            master_metadata_track_name: catalogue[artist][song],
            ms_played: skipped ? 12000 : 150000 + Math.floor(random() * 90000),
            skipped,
          })
        }
      }
    }
    return new File([JSON.stringify(records)], 'Streaming_History_Audio_' + year + '.json', { type: 'application/json' })
  })
}
