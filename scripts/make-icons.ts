/// <reference lib="dom" />
// Draws the Holy Moo app icons from the cow in src/mascot/Cow.tsx, so the icons,
// the favicon and the header always show the same cow.
//
//   node scripts/make-icons.ts
//
// It renders CowFace (the head and halo) to SVG through Vite, writes
// public/favicon.svg, then has Chromium draw each PNG the manifest and
// index.html name: icons/icon-192.png and icon-512.png (round, on a clear
// background), icons/maskable-512.png (full square, the cow inside the middle
// 70% that every phone's mask keeps) and icons/apple-touch-icon.png (180 px,
// full square: iPhones round the corners themselves).
// Needs Chromium for Playwright: `npx playwright install chromium` once.
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { createElement, type ComponentType } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const PINK = '#fde3ea'
const PINK_EDGE = '#f7b9c9'

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { CowFace } = (await server.ssrLoadModule('/src/mascot/Cow.tsx')) as { CowFace: ComponentType }
const face = renderToStaticMarkup(createElement(CowFace, {}))
await server.close()

/** The face as a nested <svg> placed at x, y with width w (its height follows its 180 × 136 frame). */
const placed = (x: number, y: number, w: number) =>
  face.replace(/^<svg[^>]*?(viewBox="[^"]+")[^>]*>/, `<svg x="${x}" y="${y}" width="${w}" height="${(w * 136) / 180}" $1>`)

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${body}</svg>`
const round = svg(`<circle cx="100" cy="100" r="96" fill="${PINK}" stroke="${PINK_EDGE}" stroke-width="6"/>${placed(16, 42, 168)}`)
const maskable = svg(`<rect width="200" height="200" fill="${PINK}"/>${placed(38, 56, 124)}`)
const apple = svg(`<rect width="200" height="200" fill="${PINK}"/>${placed(12, 40, 176)}`)

writeFileSync('public/favicon.svg', round + '\n')

const browser = await chromium.launch()
const page = await browser.newPage()
for (const [file, art, size] of [
  ['icon-192.png', round, 192],
  ['icon-512.png', round, 512],
  ['maskable-512.png', maskable, 512],
  ['apple-touch-icon.png', apple, 180],
] as const) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<html><body style="margin:0;background:transparent">${art.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`)
  await page.locator('svg').first().screenshot({ path: `public/icons/${file}`, omitBackground: true })
  console.log(`public/icons/${file}`)
}
await browser.close()
