// 视觉审查辅助：把 34 种新增视效实际应用到示例项目的进度卡上，逐个截取（只读本机 dist）
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const OUT = path.resolve('shots/style-expansion/effects-preview')
fs.mkdirSync(OUT, { recursive: true })
const NEW_IDS = [
  'frost', 'prism', 'honey', 'puffy', 'papercut', 'memphis',
  'iridescent', 'sunset', 'stardust', 'neonedge', 'sheen', 'ember',
  'riso', 'film', 'vhs', 'blueprint', 'newsprint', 'deco', 'washi', 'comic', 'polaroid',
  'wood', 'brushed', 'concrete', 'terrazzo', 'leather', 'linen', 'enamel', 'sandstone',
  'levitate', 'shimmer', 'pulse', 'wobble', 'ripple',
]
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.goto(pathToFileURL(path.resolve('dist/index.html')).href, { waitUntil: 'load' })
await page.waitForTimeout(1000)
await page.locator('.rail-item', { hasText: '视效' }).click()
await page.waitForTimeout(500)
await page.locator('.artboard [data-el-id="home-progress"]').click()
await page.waitForTimeout(300)
const rect = await page.locator('.artboard [data-el-id="home-progress"]').boundingBox()
const pad = 22
const clip = { x: Math.max(0, rect.x - pad), y: Math.max(0, rect.y - pad), width: rect.width + pad * 2, height: rect.height + pad * 2 }
for (const id of NEW_IDS) {
  const tile = page.locator(`.effects-panel .fx-tile:has(.fx-demo.fx-${id})`)
  if ((await tile.count()) !== 1) throw new Error('找不到唯一卡片: ' + id)
  await tile.click()
  await page.waitForTimeout(id === 'levitate' || id === 'wobble' || id === 'iridescent' ? 900 : 320)
  // 点画布左侧空白取消选中，截取没有选框/手柄干扰的真实成品质感
  await page.mouse.click(470, 640)
  await page.waitForTimeout(240)
  if (await page.locator('.selection-box').count()) throw new Error('未取消选中: ' + id)
  await page.screenshot({ path: path.join(OUT, `${String(NEW_IDS.indexOf(id) + 1).padStart(2, '0')}-${id}.png`), clip })
  await page.locator('.artboard [data-el-id="home-progress"]').click()
  await page.waitForTimeout(180)
}
console.log(JSON.stringify({ captured: NEW_IDS.length, rect, clip, errors }))
await browser.close()
