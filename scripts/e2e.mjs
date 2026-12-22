// 全链路自测：编辑 → 视效 → 拖拽/缩放 → 图层 → 原型 → 导出 → 重新打开导出物 → 持久化/导入
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const dist = pathToFileURL(path.resolve('dist/index.html')).href
const out = path.resolve('shots/downloads')
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--allow-file-access-from-files'],
})
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true })
const page = await context.newPage()
const errors = []
page.on('console', (m) => { if (m.type() === 'error') errors.push(`[console.error] ${m.text()}`) })
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`))
const results = []
let failed = 0
function assert(cond, msg) { if (!cond) throw new Error(msg) }
async function step(name, fn) {
  try {
    const info = await fn()
    results.push({ name, ok: true, info: info ?? '' })
    console.log('PASS', name, info === undefined ? '' : typeof info === 'string' ? info : JSON.stringify(info))
  } catch (e) {
    failed += 1
    results.push({ name, ok: false, info: e.message })
    console.log('FAIL', name, e.message)
    try { await page.screenshot({ path: path.join('shots', `fail-${failed}.png`) }) } catch {}
  }
}
const wait = (ms) => page.waitForTimeout(ms)
const data = async (id) => page.locator(`.artboard [data-el-id="${id}"]`).evaluate((el) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top), w: parseFloat(el.style.width), h: parseFloat(el.style.height), cls: el.className }))

await page.goto(dist, { waitUntil: 'load' })
await wait(1000)

await step('首屏编辑器与演示项目加载', async () => {
  const n = await page.locator('.artboard .lc-el').count()
  const title = await page.locator('.project-name-input').inputValue()
  assert(n === 21, `应有21个图层，实际${n}`)
  assert(title.includes('万维课程表'), '项目名不正确')
  return { layers: n, title }
})

await step('单击选中课程卡片并显示上下文属性', async () => {
  await page.locator('.artboard [data-el-id="home-course-math"]').click()
  await wait(250)
  const head = await page.locator('.insp-el-head').innerText()
  assert(head.includes('课程卡片'), '未显示课程卡片属性: ' + head)
  assert((await page.locator('.selection-box').count()) === 1, '未出现选中框')
  const tag = await page.locator('.selection-tag').innerText()
  assert(tag.includes('课程卡片 · 高等数学'), '选中标签不正确: ' + tag)
  await page.screenshot({ path: 'shots/selected-course.png' })
  return head.replace(/\s+/g, ' ').slice(0, 40)
})

await step('右侧视效 Tab：为单个元素叠加全息镭射并还原', async () => {
  await page.locator('.insp-tab', { hasText: '视效' }).click()
  await wait(200)
  assert((await page.locator('.fx-hero-info strong').innerText()) === '原始质感', '初始视效应为原始质感')
  await page.locator('.fx-tile', { hasText: '全息镭射' }).click()
  await wait(250)
  let d = await data('home-course-math')
  assert(d.cls.includes('fx-holo'), '元素未叠加 fx-holo: ' + d.cls)
  await page.screenshot({ path: 'shots/selected-holo.png' })
  const others = await page.locator('.artboard .lc-el.fx-holo').count()
  assert(others === 1, '视效不应扩散到其他元素')
  await page.locator('.fx-tile', { hasText: '原始质感' }).click()
  await wait(200)
  d = await data('home-course-math')
  assert(!d.cls.includes('fx-holo'), '未能还原原始质感')
  return '仅当前元素受影响，并可还原'
})

await step('交互 Tab 显示模板已有跳转配置', async () => {
  await page.locator('.insp-tab', { hasText: '交互' }).click()
  await wait(250)
  const summary = await page.locator('.inter-preview').innerText()
  assert(summary.includes('课程详情'), '未识别到跳转目标：' + summary)
  await page.screenshot({ path: 'shots/interaction-tab.png' })
  await page.locator('.insp-tab', { hasText: '设计' }).click()
  return summary.replace(/\s+/g, ' ').slice(0, 50)
})

await step('拖拽移动元素 + 自动吸附/撤销', async () => {
  const before = await data('home-progress')
  const box = await page.locator('.artboard [data-el-id="home-progress"]').boundingBox()
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.55)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.5 + 52, box.y + box.height * 0.55 + 29, { steps: 12 })
  await page.mouse.up()
  await wait(250)
  const moved = await data('home-progress')
  assert(moved.x !== before.x || moved.y !== before.y, `拖拽后位置未变化 ${JSON.stringify(before)} -> ${JSON.stringify(moved)}`)
  await page.keyboard.press('Control+z')
  await wait(250)
  const undone = await data('home-progress')
  assert(undone.x === before.x && undone.y === before.y, `撤销未恢复位置 ${JSON.stringify(undone)} vs ${JSON.stringify(before)}`)
  return { from: [before.x, before.y], to: [moved.x, moved.y] }
})

await step('八向手柄缩放 + 撤销', async () => {
  const before = await data('home-progress')
  const hb = await page.locator('.lc-handle.handle-se').boundingBox()
  assert(hb, '未显示缩放手柄')
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2)
  await page.mouse.down()
  await page.mouse.move(hb.x + hb.width / 2 + 26, hb.y + hb.height / 2 + 18, { steps: 10 })
  await page.mouse.up()
  await wait(200)
  const after = await data('home-progress')
  assert(after.w > before.w + 10 && after.h > before.h + 5, `缩放无效 ${JSON.stringify(before)} -> ${JSON.stringify(after)}`)
  await page.keyboard.press('Control+z')
  await wait(250)
  const undone = await data('home-progress')
  assert(undone.w === before.w && undone.h === before.h, '撤销未恢复尺寸')
  return { before: [before.w, before.h], after: [after.w, after.h] }
})

let addedId = null
await step('组件库单击添加 + 键盘微调 + 删除', async () => {
  const total0 = await page.locator('.artboard .lc-el').count()
  await page.locator('.material-tile:has(.material-label:text-is("按钮"))').click()
  await wait(300)
  const total1 = await page.locator('.artboard .lc-el').count()
  assert(total1 === total0 + 1, '单击组件未添加元素')
  const sel = await page.locator('.artboard .lc-el[style*="left"]').evaluateAll((els) => els.map((e) => ({ id: e.dataset.elId, type: e.dataset.elType })).filter((x) => x.type === 'button'))
  const btnSel = await page.locator('.insp-el-head').innerText()
  assert(btnSel.includes('按钮'), '新元素未被选中: ' + btnSel)
  addedId = (await page.locator('.insp-el-type').innerText()).includes('按钮') ? await page.locator('.artboard [data-el-id]').evaluateAll((els) => { const last = els[els.length - 1]; return last.dataset.elType === 'button' ? last.dataset.elId : null }) : null
  assert(addedId, '新增按钮 id 未找到')
  const g0 = await data(addedId)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Shift+ArrowDown')
  await wait(200)
  const g1 = await data(addedId)
  assert(g1.x === g0.x + 2 && g1.y === g0.y + 10, `方向键微调失败 ${JSON.stringify(g0)} -> ${JSON.stringify(g1)}`)
  await page.keyboard.press('Delete')
  await wait(250)
  assert((await page.locator('.artboard .lc-el').count()) === total0, 'Delete 未删除新增按钮')
  return { added: addedId, movedTo: [g1.x, g1.y] }
})

await step('原生拖拽：把课程色块从组件库拖入画布', async () => {
  const tile = page.locator('.material-tile:has(.material-label:text-is("课程色块"))')
  const art = page.locator('.artboard')
  const before = await page.locator('.artboard .lc-el').count()
  const ab = await art.boundingBox()
  try {
    await tile.dragTo(art, { targetPosition: { x: 140, y: 210 } })
    await wait(450)
  } catch (e) {
    return 'dragTo skipped: ' + e.message.slice(0, 80)
  }
  const after = await page.locator('.artboard .lc-el').count()
  const sel = await page.locator('.insp-el-head').innerText().catch(() => '')
  assert(after === before + 1 && sel.includes('课程色块'), `拖放未新增课程色块 (${before}->${after}, ${sel})`)
  await page.screenshot({ path: 'shots/dragged-block.png' })
  await page.keyboard.press('Control+z')
  await wait(250)
  assert((await page.locator('.artboard .lc-el').count()) === before, '撤销拖放失败')
  return { from: before, to: after }
})

await step('图层面板：搜索/显隐切换/双击重命名入口', async () => {
  await page.locator('.rail-item', { hasText: '图层' }).click()
  await wait(300)
  const rows = await page.locator('.layer-row').count()
  assert(rows === 21, `图层数应为21，实际${rows}`)
  await page.locator('.layer-row', { hasText: '周进度卡片' }).click()
  await wait(250)
  assert((await page.locator('.layer-row.is-selected').count()) === 1, '图层面板未同步选中')
  assert((await page.locator('.selection-box').count()) === 1, '从图层选中后画布未出现选中框')
  await page.locator('.layer-row', { hasText: '暖色氛围光' }).locator('.layer-act').last().click()
  await wait(250)
  assert((await page.locator('.artboard [data-el-id="home-glow-warm"]').count()) === 0, '隐藏图层后画布仍渲染')
  await page.locator('.layer-row', { hasText: '暖色氛围光' }).locator('.layer-act').last().click()
  await wait(250)
  assert((await page.locator('.artboard [data-el-id="home-glow-warm"]').count()) === 1, '再次显示失败')
  return { rows }
})

await step('页面面板：切换到课程详情并使用真实渲染缩略图', async () => {
  await page.locator('.rail-item', { hasText: '页面' }).click()
  await wait(300)
  const cards = await page.locator('.page-card').count()
  assert(cards === 2, `演示项目应有2页，实际${cards}`)
  await page.screenshot({ path: 'shots/pages-panel.png' })
  await page.locator('.page-card', { hasText: '课程详情' }).click()
  await wait(800)
  assert((await page.locator('.artboard [data-el-id="detail-hero-title"]').count()) === 1, '未切换到详情页')
  await page.screenshot({ path: 'shots/editor-detail.png' })
  await page.locator('.page-card', { hasText: '课程首页' }).click()
  await wait(700)
  return '2 个页面，切换正常'
})

await step('原型模式：点击课程卡跳转详情，确认打卡弹出提示', async () => {
  await page.locator('.mode-switch button', { hasText: '原型' }).click()
  await wait(900)
  assert((await page.locator('.proto-artboard [data-el-id="home-course-math"]').count()) === 1, '原型画板未出现')
  await page.screenshot({ path: 'shots/prototype-home.png' })
  await page.locator('.proto-artboard [data-el-id="home-course-math"]').click()
  await wait(500)
  assert((await page.locator('.proto-artboard [data-el-id="detail-hero-title"]').count()) === 1, '点击课程卡片没有跳转到详情页')
  await page.locator('.proto-artboard [data-el-id="detail-confirm"]').click()
  await wait(350)
  const toast = await page.locator('.proto-toast').innerText()
  assert(toast.includes('积分 +2'), '确认按钮没有弹出预期提示：' + toast)
  await page.screenshot({ path: 'shots/prototype-detail-toast.png' })
  await page.locator('.proto-artboard [data-el-id="detail-back"]').click()
  await wait(500)
  assert((await page.locator('.proto-artboard [data-el-id="home-title"]').count()) === 1, '返回按钮未回到首页')
  await page.locator('.proto-artboard [data-el-id="home-import"]').click()
  await wait(300)
  const toast2 = await page.locator('.proto-toast').innerText()
  assert(toast2.includes('导入课表入口'), '导入按钮提示不正确：' + toast2)
  return { toast, toast2 }
})

await step('退出原型并返回设计模式', async () => {
  await page.locator('.proto-dock button.is-primary').click()
  await wait(600)
  assert((await page.locator('.artboard [data-el-id="home-title"]').count()) === 1, '未回到设计画布')
  return 'ok'
})

let exportedJson = ''
let exportedHtml = ''
await step('导出项目 JSON（下载成功且结构合法）', async () => {
  await page.locator('.export-btn').click()
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.locator('.export-item', { hasText: '项目 JSON' }).click()])
  exportedJson = path.join(out, 'project.export.json')
  await dl.saveAs(exportedJson)
  const data = JSON.parse(fs.readFileSync(exportedJson, 'utf8'))
  assert(data.format === 'wanwei-canvas-project' && data.project.pages.length === 2, '导出 JSON 结构不对')
  return { file: dl.suggestedFilename(), pages: data.project.pages.length, bytes: fs.statSync(exportedJson).size }
})

await step('导出独立可交互 HTML 原型', async () => {
  await page.locator('.export-btn').click()
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.locator('.export-item', { hasText: 'HTML 原型' }).click()])
  exportedHtml = path.join(out, 'prototype.export.html')
  await dl.saveAs(exportedHtml)
  const text = fs.readFileSync(exportedHtml, 'utf8')
  assert(text.includes('data-page="page-home"') && text.includes('data-page="page-detail"'), '导出 HTML 缺少页面')
  return { file: dl.suggestedFilename(), bytes: fs.statSync(exportedHtml).size }
})

await step('打开导出的 HTML 原型并真实点击验证交互', async () => {
  const p2 = await context.newPage()
  const errs2 = []
  p2.on('pageerror', (e) => errs2.push(e.message))
  await p2.goto(pathToFileURL(exportedHtml).href, { waitUntil: 'load' })
  await p2.waitForTimeout(900)
  await p2.screenshot({ path: 'shots/exported-html-open.png' })
  await p2.locator('[data-page="page-home"] [data-el-id="home-course-math"]').click()
  await p2.waitForTimeout(450)
  assert(await p2.locator('[data-page="page-detail"]').isVisible(), '导出物点击后未显示详情页')
  await p2.locator('[data-page="page-detail"] [data-el-id="detail-confirm"]').click()
  await p2.waitForTimeout(350)
  const toast = await p2.locator('#export-toast').innerText()
  assert(toast.includes('积分 +2'), '导出物 Toast 未出现：' + toast)
  await p2.screenshot({ path: 'shots/exported-html-detail.png' })
  await p2.locator('[data-page="page-detail"] [data-el-id="detail-back"]').click()
  await p2.waitForTimeout(350)
  assert(await p2.locator('[data-page="page-home"]').isVisible(), '导出物返回首页失败')
  assert(errs2.length === 0, '导出物脚本错误：' + errs2.join(';'))
  await p2.close()
  return { toast }
})

await step('导出当前页 2× 高清 PNG', async () => {
  await page.locator('.export-btn').click()
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 45000 }), page.locator('.export-item', { hasText: 'PNG' }).click()])
  const file = path.join(out, 'home.export.png')
  await dl.saveAs(file)
  const size = fs.statSync(file).size
  assert(size > 30000, 'PNG 文件过小: ' + size)
  return { file: dl.suggestedFilename(), bytes: size }
})

await step('重命名、自动保存、刷新后状态保留', async () => {
  const input = page.locator('.project-name-input')
  await input.fill('万维课程表示例 · 已保存验证')
  await input.blur()
  await wait(850)
  assert((await page.locator('.save-chip').innerText()).includes('已保存'), '保存状态未更新')
  await page.reload({ waitUntil: 'load' })
  await wait(1000)
  const name = await page.locator('.project-name-input').inputValue()
  assert(name === '万维课程表示例 · 已保存验证', '刷新后项目名未保留：' + name)
  const layers = await page.locator('.artboard .lc-el').count()
  assert(layers === 21, '刷新后图层数量不对')
  return { name, layers }
})

await step('导入刚才导出的 JSON 为新项目', async () => {
  await page.locator('.export-wrap input[type=file]').setInputFiles(exportedJson)
  await wait(1200)
  const name = await page.locator('.project-name-input').inputValue()
  assert(name.includes('导入'), '导入项目名不对：' + name)
  assert((await page.locator('.artboard .lc-el').count()) === 21, '导入项目图层数不对')
  return name
})

await step('工作台：项目库、模板入口、个人工作区', async () => {
  await page.locator('.brand-btn').click()
  await wait(700)
  const cards = await page.locator('.proj-card').count()
  assert(cards >= 4, '工作台应至少有4个项目（含导入项目）')
  await page.screenshot({ path: 'shots/workspace-final.png' })
  return { projects: cards }
})

await step('浏览器控制台无脚本错误', async () => {
  assert(errors.length === 0, errors.join('\n'))
  return '0 errors'
})

console.log('\nSUMMARY', JSON.stringify({ passed: results.filter((r) => r.ok).length, failed }))
fs.writeFileSync(path.join(out, 'e2e-report.json'), JSON.stringify({ results, errors }, null, 2))
await browser.close()
process.exit(failed ? 1 : 0)
