import { expect, it } from 'vitest'
import { analyzeFiles } from './analysis'
import { insights } from './insights'
import { demoFiles } from './demo'

it('uses the real importer and compares only with earlier years', async () => {
  const files = await Promise.all(demoFiles().map(async file => ({
    name: file.name,
    bytes: await new Promise<Uint8Array>(resolve => {
      const reader = new FileReader()
      reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer))
      reader.readAsArrayBuffer(file)
    })
  })))
  const data = await analyzeFiles(files)
  expect(data.hasIssues).toBe(false)
  expect(insights(data,'2024').discovery).toBeNull()
  const latest = insights(data,'2025')
  expect(latest.discovery).toBe(3/8)
  expect(latest.songs).toBe(24)
  expect(latest.months.every(value => value > 0)).toBe(true)
  expect(latest.plays).toBeGreaterThan(1000)
  expect(insights(data,'2022').share).toBeNull()
})
