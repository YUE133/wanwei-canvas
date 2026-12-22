// 生成交付截图（真实运行 dist/index.html 的 Chrome 截图）
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const dist = pathToFileURL(path.resolve('dist/index.html')).href
const outDir = path.resolve('交付截图')
fs.mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files', '--font-render-hinting=none'] })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const page = await context.newPage()
const shot = async (name) => { await page.screenshot({ path: path.join(outDir, `${name}.png`) }); console.log('SHOT', name) }
const wait = (ms) => page.waitForTimeout(ms)

await page.goto(dist, { waitUntil: 'load' })
await wait(1600)
await shot('02-编辑器-设计工作台')

// 单元素视效
await page.locator('.artboard [data-el-id="home-course-math"]').click()
await wait(250)
await page.locator('.rail-item', { hasText: '视效' }).click()
await wait(400)
await shot('03-单个UI视效库')
await page.locator('.insp-tab', { hasText: '视效' }).click()
await wait(300)
await page.locator('.inspector .fx-tile', { hasText: '极光流光' }).click()
await wait(900)
await page.evaluate(() => { const el = document.querySelector('.insp-body'); if (el) el.scrollTop = 0 })
await wait(250)
await shot('04-为单个元素应用极光流光')

// 原型演示
await page.locator('.mode-switch button', { hasText: '原型' }).click()
await wait(900)
await page.locator('.proto-artboard [data-el-id="home-course-math"]').click()
await wait(500)
await page.locator('.proto-artboard [data-el-id="detail-confirm"]').click()
await wait(420)
await shot('05-可点击原型-详情与轻提示')
await page.locator('.proto-dock button.is-primary').click()
await wait(700)

// 课程详情设计态
await page.locator('.rail-item', { hasText: '页面' }).click()
await wait(300)
await page.locator('.page-card', { hasText: '课程详情' }).click()
await wait(800)
await shot('06-课程详情-设计态')
await page.locator('.page-card', { hasText: '课程首页' }).click()
await wait(700)

// 主题库
await page.locator('.rail-item', { hasText: '主题' }).click()
await wait(400)
await shot('07-风格主题库-松间纸感')
for (const [name, label] of [['午夜霓虹', '08-风格主题-午夜霓虹'], ['奶油果冻', '09-风格主题-奶油果冻'], ['海盐晴空', '10-风格主题-海盐晴空'], ['山茶杂志', '11-风格主题-山茶杂志'], ['波普粗野', '12-风格主题-波普粗野']]) {
  await page.locator('.theme-card', { hasText: name }).click()
  await wait(3400)
  await shot(label)
}

// PULSE 模板（全新上下文，避免残留主题/提示）
const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const p2 = await ctx2.newPage()
await p2.goto(dist, { waitUntil: 'load' })
await p2.waitForTimeout(1100)
await p2.locator('.rail-item', { hasText: '模板' }).click()
await p2.waitForTimeout(650)
await p2.screenshot({ path: path.join(outDir, '13-模板中心.png') })
await p2.locator('.tpl-card', { hasText: 'PULSE 燃动' }).click()
await p2.waitForTimeout(3500)
await p2.screenshot({ path: path.join(outDir, '14-PULSE燃动-暗色霓虹训练App.png') })
await p2.locator('.mode-switch button', { hasText: '原型' }).click()
await p2.waitForTimeout(900)
await p2.locator('.proto-artboard [data-el-id="pulse-start"]').click()
await p2.waitForTimeout(450)
await p2.screenshot({ path: path.join(outDir, '15-PULSE燃动-原型交互.png') })
await ctx2.close()

// 工作台
const ctx3 = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
const p3 = await ctx3.newPage()
await p3.goto(dist, { waitUntil: 'load' })
await p3.waitForTimeout(900)
await p3.locator('.brand-btn').click()
await p3.waitForTimeout(1400)
await p3.screenshot({ path: path.join(outDir, '01-工作台-作品与模板入口.png') })
await ctx3.close()

await browser.close()
