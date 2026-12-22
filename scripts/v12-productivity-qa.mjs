// 万维画布 v1.2 验收：单人生产力 → 组件系统 → 自动布局与约束 → 高级交互（原型 + 独立 HTML 导出）
// 全部在本机 dist/index.html 与临时浏览器上下文中完成，不访问线上 8092。
import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const dist = pathToFileURL(path.resolve('dist/index.html')).href
const OUT = path.resolve('shots/v12-tools')
fs.mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] })
const results = []
let failed = 0
async function open() {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push('[console] ' + m.text()) })
  await page.goto(dist, { waitUntil: 'load' })
  await page.waitForTimeout(950)
  return { ctx, page, errors }
}
function assert(cond, msg) { if (!cond) throw new Error(msg) }
async function step(name, fn) {
  try { const info = await fn(); results.push({ name, ok: true, info: info ?? '' }); console.log('PASS', name, info === undefined ? '' : JSON.stringify(info)) }
  catch (e) { failed++; results.push({ name, ok: false, info: e.message }); console.log('FAIL', name, e.message) }
}
const num = (v) => Math.round(parseFloat(v) * 100) / 100
async function geo(page, id) {
  return page.locator(`.artboard .lc-el[data-el-id="${id}"]`).evaluate((el) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top), w: parseFloat(el.style.width), h: parseFloat(el.style.height) }))
}
async function setNative(page, locator, value) {
  await locator.evaluate((el, v) => {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set
    setter?.call(el, String(v))
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }, value)
  await page.waitForTimeout(110)
}
const art = (page, id) => page.locator(`.artboard .lc-el[data-el-id="${id}"]`)

/* ═══════════════════ 1. 多选 / 对齐分布 / 编组 / 层内选择 ═══════════════════ */
const c1 = await open()
const p1 = c1.page

await step('多选：单击 + Ctrl 增选，出现多选边框与多选检查器', async () => {
  await art(p1, 'home-course-math').click(); await p1.waitForTimeout(160)
  await art(p1, 'home-course-english').click({ modifiers: ['Control'] }); await p1.waitForTimeout(220)
  assert((await p1.locator('.selection-box.is-multi-member').count()) === 2, '应有 2 个多选成员框')
  assert((await p1.locator('[data-multi-selection-box]').count()) === 1, '缺少多选包围框')
  assert(/2\s*个图层/.test(await p1.locator('.multi-selection-tag').innerText()), '多选计数标签不对: ' + await p1.locator('.multi-selection-tag').innerText())
  assert((await p1.locator('[data-multi-inspector]').count()) === 1, '右侧未出现多选检查器')
  return '2 个图层 · 包围框 + 成员框 + 多选检查器'
})

await step('多选对齐与撤销：相对选区左对齐 → Ctrl+Z 恢复', async () => {
  const a0 = await geo(p1, 'home-course-math'); const b0 = await geo(p1, 'home-course-english')
  await p1.locator('[data-multi-inspector] button[aria-label="左对齐"]').click(); await p1.waitForTimeout(220)
  const a1 = await geo(p1, 'home-course-math'); const b1 = await geo(p1, 'home-course-english')
  assert(a1.x === b1.x && a1.x === Math.min(a0.x, b0.x), `左对齐失败 ${JSON.stringify({ a0, b0, a1, b1 })}`)
  await p1.keyboard.press('Control+z'); await p1.waitForTimeout(260)
  const a2 = await geo(p1, 'home-course-math'); const b2 = await geo(p1, 'home-course-english')
  assert(a2.x === a0.x && b2.x === b0.x, '撤销后位置未恢复')
  return { alignedX: a1.x, restored: [a2.x, b2.x] }
})

await step('多选等间距分布：三张课程卡垂直方向间隔完全相等', async () => {
  await art(p1, 'home-course-data').click({ modifiers: ['Control'] }); await p1.waitForTimeout(180)
  assert((await p1.locator('.selection-box.is-multi-member').count()) === 3, '应选中 3 个成员')
  await p1.locator('[data-multi-inspector] button', { hasText: '垂直等距' }).click(); await p1.waitForTimeout(280)
  const ids = ['home-course-math', 'home-course-english', 'home-course-data']
  const gs = []
  for (const id of ids) gs.push({ id, ...(await geo(p1, id)) })
  gs.sort((a, b) => a.y - b.y)
  const gaps = [gs[1].y - (gs[0].y + gs[0].h), gs[2].y - (gs[1].y + gs[1].h)]
  assert(gaps[0] >= 0 && Math.abs(gaps[0] - gaps[1]) <= 1.01, '垂直间隔不相等: ' + JSON.stringify({ gs, gaps }))
  await p1.screenshot({ path: path.join(OUT, '01-多选-等间距分布.png') })
  return { order: gs.map((g) => g.y), gaps: gaps.map((x) => Math.round(x * 10) / 10) }
})

await step('编组：透明容器 + 子层缩进 + 拖动组内任意成员整体平移；双击进入层内单独选择；Esc 返回组；解除编组', async () => {
  const pre = {}; for (const id of ['home-course-math', 'home-course-english', 'home-course-data']) pre[id] = await geo(p1, id)
  await p1.locator('[data-multi-inspector] button', { hasText: '编组' }).first().click(); await p1.waitForTimeout(300)
  assert((await p1.locator('.artboard .lc-el[data-el-type="group"]').count()) === 1, '画布没有生成编组容器')
  assert((await p1.locator('.selection-tag').innerText()).includes('编组'), '选中标签不是编组')
  await p1.locator('.rail-item', { hasText: '图层' }).click(); await p1.waitForTimeout(250)
  assert((await p1.locator('.layer-row[data-depth="1"]').count()) === 3, '图层面板没有把 3 个子层缩进显示')
  const box = await art(p1, 'home-course-math').boundingBox()
  await p1.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await p1.mouse.down(); await p1.mouse.move(box.x + box.width / 2 + 30, box.y + box.height / 2 + 22, { steps: 8 }); await p1.mouse.up()
  await p1.waitForTimeout(350)
  const moved = {}; for (const id of Object.keys(pre)) moved[id] = await geo(p1, id)
  const dxs = Object.keys(pre).map((id) => Math.round(moved[id].x - pre[id].x)); const dys = Object.keys(pre).map((id) => Math.round(moved[id].y - pre[id].y))
  assert(new Set(dxs).size === 1 && new Set(dys).size === 1 && Math.abs(dxs[0]) > 5 && Math.abs(dys[0]) > 5, `组内子项没有同步平移 dx=${dxs} dy=${dys}`)
  // 双击进入组内
  await art(p1, 'home-course-math').dblclick(); await p1.waitForTimeout(300)
  const tag = (await p1.locator('.selection-tag').innerText()).replace(/\s+/g, ' ')
  assert(tag.includes('高等数学') && tag.includes('组内'), '双击未进入组内选中子元素: ' + tag)
  assert((await p1.locator('.selection-box.is-container').count()) === 0, '进入组内后仍显示整个组容器选框')
  assert((await p1.locator('.layer-row.is-selected').getAttribute('data-layer-id')) === 'home-course-math', '图层未同步精确选中子层')
  await p1.screenshot({ path: path.join(OUT, '02-层内选择-双击进入编组.png') })
  await p1.keyboard.press('Escape'); await p1.waitForTimeout(250)
  assert((await p1.locator('.selection-tag').innerText()).includes('编组'), 'Esc 未返回外层编组')
  await p1.locator('[data-ungroup]').click(); await p1.waitForTimeout(280)
  assert((await p1.locator('.artboard .lc-el[data-el-type="group"]').count()) === 0, '解除编组后容器仍在')
  assert((await p1.locator('.layer-row[data-depth="1"]').count()) === 0, '解除编组后仍存在嵌套层')
  return { movedBy: [dxs[0], dys[0]], insideSelect: tag.slice(0, 30), ungrouped: true }
})
assert(c1.errors.length === 0, '多选/编组上下文出现错误: ' + c1.errors.join(';'))
await c1.ctx.close()

/* ═══════════════════ 2. 四角圆角 ═══════════════════ */
const c2 = await open(); const p2 = c2.page
await step('独立四角圆角：拆分后四向分别调值，外层与物料内层同步且可撤销', async () => {
  await art(p2, 'home-progress').click(); await p2.waitForTimeout(200)
  await p2.locator('.insp-tab', { hasText: '样式' }).click(); await p2.waitForTimeout(260)
  await p2.locator('[data-corners-editor] .vs-clear').click(); await p2.waitForTimeout(200)
  assert((await p2.locator('.vs-corner-cell input').count()) === 4, '拆分后应有 4 个圆角滑块')
  const vals = [0, 34, 12, 48]
  for (let i = 0; i < 4; i++) await setNative(p2, p2.locator(`.vs-corner-cell input[aria-label]`).nth(i), vals[i])
  await p2.waitForTimeout(220)
  const info = await art(p2, 'home-progress').evaluate((el) => {
    const cs = getComputedStyle(el); const inner = getComputedStyle(el.querySelector(':scope > .lc-content > :first-child'))
    return { outer: [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius], inner: [inner.borderTopLeftRadius, inner.borderTopRightRadius, inner.borderBottomRightRadius, inner.borderBottomLeftRadius], cls: el.className }
  })
  assert(info.outer.join(',') === '0px,34px,12px,48px', '外层四角不正确: ' + info.outer)
  assert(info.inner.join(',') === '0px,34px,12px,48px', '物料内层没有跟随四角: ' + info.inner)
  assert(info.cls.includes('has-v-radius'), '缺少圆角覆盖类')
  await p2.screenshot({ path: path.join(OUT, '03-独立四角圆角.png') })
  await p2.keyboard.press('Escape'); await p2.waitForTimeout(120)
  return { outer: info.outer, inner: info.inner }
})
await c2.ctx.close()

/* ═══════════════════ 3. 自动布局 + 约束 ═══════════════════ */
const c3 = await open(); const p3 = c3.page
await step('纵向自动布局：多选一键包裹，间距 / 四向内边距 / 容器随内容伸缩真实重排', async () => {
  await art(p3, 'home-course-math').click(); await p3.waitForTimeout(100)
  await art(p3, 'home-course-english').click({ modifiers: ['Control'] }); await art(p3, 'home-course-data').click({ modifiers: ['Control'] }); await p3.waitForTimeout(160)
  await p3.locator('[data-multi-inspector] button', { hasText: '纵向自动布局' }).click(); await p3.waitForTimeout(350)
  const g = p3.locator('.artboard .lc-el[data-el-type="group"]').first(); const gid = await g.getAttribute('data-el-id')
  let cg = await geo(p3, gid); let m = await geo(p3, 'home-course-math'); let e = await geo(p3, 'home-course-english'); let d = await geo(p3, 'home-course-data')
  const order = [m, e, d].sort((a, b) => a.y - b.y)
  assert(order[1].y - (order[0].y + order[0].h) === 12 && order[2].y - (order[1].y + order[1].h) === 12, '初始 gap 12 未生效')
  assert(order.every((k) => k.x === Math.round(cg.x + 12)), '左内边距 12 未生效')
  assert(cg.w === Math.round(350 + 24) && cg.h === Math.round(order.reduce((s, k) => s + k.h, 0) + 24 + 24), '容器未按内容包裹: ' + JSON.stringify(cg))
  assert((await p3.locator('[data-layout-panel]').count()) === 1, '检查器未出现自动布局面板')
  await setNative(p3, p3.locator('input[aria-label="自动布局间距"]'), 4); await p3.waitForTimeout(190)
  m = await geo(p3, 'home-course-math'); e = await geo(p3, 'home-course-english'); d = await geo(p3, 'home-course-data'); cg = await geo(p3, gid)
  const ord2 = [m, e, d].sort((a, b) => a.y - b.y)
  assert(ord2[1].y - (ord2[0].y + ord2[0].h) === 4 && ord2[2].y - (ord2[1].y + ord2[1].h) === 4, 'gap 改 4 未重排')
  assert(cg.h === Math.round(ord2.reduce((s, k) => s + k.h, 0) + 8 + 24), '容器高度未随 gap 收缩')
  await setNative(p3, p3.locator('.layout-padding-grid input').nth(0), 24); await p3.waitForTimeout(180)
  const cg2 = await geo(p3, gid); const m2 = await geo(p3, 'home-course-math')
  const first = ord2[0].y === m.y ? m2 : (await geo(p3, 'home-course-english'))
  assert(cg2.h === cg.h + 12 && cg2.y === cg.y, '上内边距修改后容器高度 / 位置不对')
  assert(first.y === order[0].y + 12 || m2.x >= cg2.x + 12, '子项未跟随上内边距')
  // 记录当前顺序首项校验
  const kids = []
  for (const id of ['home-course-math', 'home-course-english', 'home-course-data']) kids.push({ id, ...(await geo(p3, id)) })
  kids.sort((a, b) => a.y - b.y)
  assert(kids[0].y === cg2.y + 24, '第一个子项未从容器顶部 +24px 开始: ' + JSON.stringify({ kids, cg2 }))
  await p3.screenshot({ path: path.join(OUT, '04-纵向自动布局-间距与内边距.png') })
  return { gid, initial: [cg.w, cg.h], gap4: [cg.h], padTop24: [cg2.h], firstY: kids[0].y }
})

await step('横向自动布局：切换方向后按行排列，主轴/交叉轴参数重算', async () => {
  await p3.locator('[data-layout-panel] .seg-mini button', { hasText: '横向' }).click(); await p3.waitForTimeout(320)
  const g = p3.locator('.artboard .lc-el[data-el-type="group"]').first(); const gid = await g.getAttribute('data-el-id'); const cg = await geo(p3, gid)
  const kids = []; for (const id of ['home-course-math', 'home-course-english', 'home-course-data']) kids.push({ id, ...(await geo(p3, id)) })
  kids.sort((a, b) => a.x - b.x)
  assert(kids[1].x - (kids[0].x + kids[0].w) === 4 && kids[2].x - (kids[1].x + kids[1].w) === 4, '横向 gap 4 不成立: ' + JSON.stringify(kids))
  assert(kids.every((k) => k.y === cg.y + 24), '交叉轴起点未按上内边距对齐')
  assert(cg.w === Math.round(kids.reduce((s, k) => s + k.w, 0) + 4 * 2 + 12 * 2), '横向容器宽度不等于内容 + 间距 + 左右内边距: ' + JSON.stringify({ cg, kids }))
  assert(cg.h === Math.round(Math.max(...kids.map((k) => k.h)) + 24 + 12), '横向容器高度不等于最高子项 + 上下内边距')
  await p3.screenshot({ path: path.join(OUT, '05-横向自动布局.png') })
  return { dir: 'horizontal', container: [cg.w, cg.h], xs: kids.map((k) => k.x) }
})

await step('编组约束：子层设为靠右固定，拉伸父容器后该子项跟随右移，另一子项保持靠左', async () => {
  await p3.reload({ waitUntil: 'load' }); await p3.waitForTimeout(900)
  await art(p3, 'home-avatar').click(); await p3.waitForTimeout(100)
  await art(p3, 'home-brand-mark').click({ modifiers: ['Control'] }); await p3.waitForTimeout(150)
  await p3.locator('[data-multi-inspector] button', { hasText: '编组' }).first().click(); await p3.waitForTimeout(300)
  await art(p3, 'home-avatar').dblclick(); await p3.waitForTimeout(280)
  assert((await p3.locator('[data-constraints-panel]').count()) === 1, '子层未显示约束面板')
  await p3.locator('select[aria-label="水平约束"]').selectOption('right'); await p3.waitForTimeout(180)
  await p3.keyboard.press('Escape'); await p3.waitForTimeout(250)
  const gid = await p3.locator('.artboard .lc-el[data-el-type="group"][data-el-id^="grp_"]').getAttribute('data-el-id')
  const g0 = await geo(p3, gid); const av0 = await geo(p3, 'home-avatar'); const bm0 = await geo(p3, 'home-brand-mark')
  const hb = await p3.locator('.handle-e').boundingBox()
  await p3.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await p3.mouse.down(); await p3.mouse.move(hb.x + hb.width / 2 + 60, hb.y + hb.height / 2, { steps: 8 }); await p3.mouse.up(); await p3.waitForTimeout(320)
  const g1 = await geo(p3, gid); const av1 = await geo(p3, 'home-avatar'); const bm1 = await geo(p3, 'home-brand-mark')
  const grew = Math.round(g1.w - g0.w)
  assert(grew >= 55, `父容器未随向右拖动拉伸（屏幕 60px 约等于画板 77px）: ${g0.w}→${g1.w}`)
  assert(Math.abs((av1.x - av0.x) - grew) <= 1 && av1.w === av0.w, `靠右子项未跟随右移 ${grew}px: ${av0.x}→${av1.x}`)
  assert(bm1.x === bm0.x, `默认靠左子项不应移动: ${bm0.x}→${bm1.x}`)
  await p3.screenshot({ path: path.join(OUT, '06-约束-右侧固定.png') })
  return { groupW: [g0.w, g1.w], rightChildX: [av0.x, av1.x], leftChildX: [bm0.x, bm1.x] }
})
assert(c3.errors.length === 0, '布局/约束上下文出现错误: ' + c3.errors.join(';'))
await c3.ctx.close()

/* ═══════════════════ 4. 组件系统 ═══════════════════ */
const c4 = await open(); const p4 = c4.page
let compId = ''
await step('组件母版：从选中元素创建，进入「组件库」并生成母版徽标与卡片', async () => {
  await art(p4, 'home-title').click(); await p4.waitForTimeout(180)
  await p4.locator('.rail-item', { hasText: '组件库' }).click(); await p4.waitForTimeout(280)
  assert((await p4.locator('[data-create-component]').innerText()).includes('页面标题'), '创建按钮没有读取当前选中名称: ' + await p4.locator('[data-create-component]').innerText())
  await p4.locator('[data-create-component]').click(); await p4.waitForTimeout(420)
  compId = await p4.locator('[data-component-card]').getAttribute('data-component-card')
  assert(!!compId, '组件库没有出现新组件')
  assert((await p4.locator('.artboard [data-component-role="master"]').count()) === 1, '画布未标记母版')
  assert((await p4.locator('.uc-card').count()) === 1 && (await p4.locator('[data-insert-component]').count()) === 1, '组件卡片或插入按钮缺失')
  assert((await p4.locator('[data-component-banner="master"]').innerText()).includes('母版'), '检查器未显示母版说明')
  assert((await p4.locator('.uc-preview .lc-el').innerText()).includes('我的课表'), '组件预览没有真实渲染内容')
  await p4.screenshot({ path: path.join(OUT, '07-组件库-母版与卡片.png') })
  return { compId, preview: '真实渲染 我的课表' }
})

let variantId = ''
let inst1 = ''; let inst2 = ''; let inst3 = ''
await step('实例与覆盖：插入实例继承母版；改文字与文字颜色只覆盖当前实例，母版和其他实例不变', async () => {
  await p4.locator('[data-insert-component]').click(); await p4.waitForTimeout(360)
  inst1 = await p4.locator('.artboard [data-component-role="instance"]').last().getAttribute('data-el-id')
  const ins = () => p4.locator(`.artboard .lc-el[data-el-id="${inst1}"]`)
  assert((await ins().innerText()).includes('我的课表'), '实例没有继承母版文字')
  assert((await p4.locator('[data-component-banner="instance"]').count()) === 1, '实例检查器标识缺失')
  const textRow = p4.locator('.inspector .ctrl-row').filter({ hasText: '文字内容' }).first()
  await p4.locator('.insp-tab', { hasText: '设计' }).click(); await p4.waitForTimeout(160)
  await setNative(p4, textRow.locator('textarea'), '实例专属标题')
  await p4.waitForTimeout(180)
  assert((await ins().innerText()).includes('实例专属标题'), '实例文字覆盖未生效')
  assert((await art(p4, 'home-title').innerText()).includes('我的课表'), '修改实例污染了母版文字')
  const colorRow = p4.locator('.inspector .ctrl-row').filter({ hasText: '文字颜色' }).first()
  await setNative(p4, colorRow.locator('.color-text'), '#c2185b'); await p4.waitForTimeout(180)
  const col = await ins().evaluate((el) => getComputedStyle(el.querySelector('.lc-content > div')).color)
  const mcol = await art(p4, 'home-title').evaluate((el) => getComputedStyle(el.querySelector('.lc-content > div')).color)
  assert(col === 'rgb(194, 24, 91)' && mcol !== col, `实例文字色覆盖异常 instance=${col} master=${mcol}`)
  return { inst1, text: '实例专属标题', color: col, masterColor: mcol }
})

await step('变体：把实例当前外观存为变体；新实例可切换回变体；变体只保存相对母版差异', async () => {
  await p4.locator('[data-component-banner="instance"] button', { hasText: '存为变体' }).click(); await p4.waitForTimeout(480)
  assert((await p4.locator('.component-variant-select option').count()) === 2, '变体下拉应出现 母版默认 + 1 个变体')
  variantId = await p4.locator('.component-variant-select select').inputValue()
  assert(!!variantId, '保存后当前实例没有切到新变体')
  assert((await p4.locator('.uc-variant-chip').count()) === 1, '组件卡片未展示变体数量 / 胶囊')
  const stored = await p4.evaluate(() => { const d = JSON.parse(localStorage.getItem('wanwei-canvas:projects:v1') || 'null'); return d?.projects?.[0]?.components?.[0] || null })
  // 可能还在防抖保存，再从界面状态验证差异已继承：母版修改后再测
  await p4.locator('[data-insert-component]').click(); await p4.waitForTimeout(360)
  const all = p4.locator('.artboard [data-component-role="instance"]'); const n = await all.count()
  inst2 = await all.nth(n - 1).getAttribute('data-el-id')
  const second = () => p4.locator(`.artboard .lc-el[data-el-id="${inst2}"]`)
  assert((await second().innerText()).includes('我的课表'), '新实例应默认使用母版外观')
  await p4.locator('.component-variant-select select').selectOption(variantId); await p4.waitForTimeout(260)
  assert((await second().innerText()).includes('实例专属标题'), '切换变体后未呈现变体文案')
  const c2 = await second().evaluate((el) => getComputedStyle(el.querySelector('.lc-content > div')).color)
  assert(c2 === 'rgb(194, 24, 91)', '变体没有保存文字颜色覆盖: ' + c2)
  return { variantId, options: 2, storedVariant: stored ? stored.variants?.length : 'pending' }
})

await step('母版更新实时同步：改母版文字与字号，默认实例立即更新，变体保留自己的覆盖同时继承母版的新字号', async () => {
  await p4.locator('[data-insert-component]').click(); await p4.waitForTimeout(340)
  const all = p4.locator('.artboard [data-component-role="instance"]'); inst3 = await all.nth((await all.count()) - 1).getAttribute('data-el-id')
  const third = () => p4.locator(`.artboard .lc-el[data-el-id="${inst3}"]`)
  assert((await third().innerText()).includes('我的课表'), '第三个默认实例初始文案不对')
  await art(p4, 'home-title').click(); await p4.waitForTimeout(280)
  const textRow = p4.locator('.inspector .ctrl-row').filter({ hasText: '文字内容' }).first()
  await setNative(p4, textRow.locator('textarea'), '母版已更新'); await p4.waitForTimeout(250)
  const fsRow = p4.locator('.inspector .ctrl-row').filter({ hasText: '字号' }).first()
  await setNative(p4, fsRow.locator('input').first(), 33); await p4.waitForTimeout(280)
  assert((await third().innerText()).includes('母版已更新'), '修改母版后默认实例未同步新文案')
  assert((await p4.locator(`.artboard .lc-el[data-el-id="${inst1}"]`).innerText()).includes('实例专属标题'), '覆盖了文字的变体实例不应被母版文案覆盖')
  const fsVariant = await p4.locator(`.artboard .lc-el[data-el-id="${inst2}"]`).evaluate((el) => getComputedStyle(el.querySelector('.lc-content > div')).fontSize)
  const fsMaster = await art(p4, 'home-title').evaluate((el) => getComputedStyle(el.querySelector('.lc-content > div')).fontSize)
  assert(fsMaster === '33px' && fsVariant === '33px', `变体应继承母版未覆盖的新字号 master=${fsMaster} variant=${fsVariant}`)
  assert((await p4.locator('.uc-card').count()) === 1, '组件数量异常')
  await p4.screenshot({ path: path.join(OUT, '08-组件-母版同步与变体实例.png') })
  return { master: '母版已更新 33px', defaultInstance: '同步新文案', variantText: '保留独立覆盖', variantInheritedFont: fsVariant }
})
await p4.waitForTimeout(750)
await step('组件持久化：自动保存的 project.components 含母版快照、1 个变体和差异属性', async () => {
  const saved = await p4.evaluate(() => { const d = JSON.parse(localStorage.getItem('wanwei-canvas:projects:v1') || 'null'); return d.projects[0].components?.[0] || null })
  assert(saved && saved.master.props.text === '母版已更新' && saved.variants.length === 1, '组件定义未持久化')
  assert(saved.variants[0].props.text === '实例专属标题' && saved.variants[0].props.color === '#c2185b', '变体差异未保存文字与颜色')
  assert(!('fontSize' in saved.variants[0].props), '变体不应固化未覆盖的 fontSize（否则母版更新无法继承）')
  return { masterText: saved.master.props.text, variantKeys: Object.keys(saved.variants[0].props) }
})
assert(c4.errors.length === 0, '组件上下文出现错误: ' + c4.errors.join(';'))
await c4.ctx.close()

/* ═══════════════════ 5. 高级交互：原型 + 独立导出 ═══════════════════ */
const c5 = await open(); const p = c5.page
let vGreet = ''; let vLogin = ''
await step('变量与绑定：创建文本/布尔变量，把首页版块标题绑定到文本变量', async () => {
  await art(p, 'home-section-title').click(); await p.waitForTimeout(200)
  await p.locator('.insp-tab', { hasText: '交互' }).click(); await p.waitForTimeout(330)
  for (let i = 0; i < 2; i++) { await p.locator('[data-add-variable]').click(); await p.waitForTimeout(160) }
  const rows = p.locator('[data-variable-row]')
  assert((await rows.count()) === 2, '应创建 2 个变量')
  vGreet = await rows.nth(0).getAttribute('data-variable-row'); vLogin = await rows.nth(1).getAttribute('data-variable-row')
  await setNative(p, rows.nth(0).locator('.var-name'), '问候语')
  await setNative(p, rows.nth(0).locator('[aria-label="初始值"]'), '游客')
  await setNative(p, rows.nth(1).locator('.var-name'), '已登录')
  await rows.nth(1).locator('select[aria-label="变量类型"]').selectOption('boolean'); await p.waitForTimeout(180)
  const initSel = p.locator(`[data-variable-row="${vLogin}"] select[aria-label="初始值"]`); await initSel.selectOption('false'); await p.waitForTimeout(150)
  const bind = p.locator('[data-binding-block] select[aria-label="文本绑定变量"]')
  assert((await bind.count()) === 1, '文本元素应出现变量绑定入口')
  await bind.selectOption(vGreet); await p.waitForTimeout(200)
  await p.locator('.artboard .lc-el[data-el-id="home-section-title"]').evaluate((el) => el)
  return { vGreet, vLogin, greeting: await p.locator(`[data-variable-row="${vGreet}"] .var-name`).inputValue(), loginInitial: await initSel.inputValue() }
})

await step('配置 7 个声明式交互：长按写变量、双击取反、悬停条件提示、抽屉浮层开关、缩放转场', async () => {
  // 长按品牌标识 → setVariable greeting = 已签到
  await art(p, 'home-brand-mark').click(); await p.waitForTimeout(220)
  await p.locator('.inspector [data-action="setVariable"]').click(); await p.waitForTimeout(220)
  await p.locator('.inspector [data-trigger="longPress"]').click(); await p.waitForTimeout(180)
  await p.locator('.inspector select[aria-label="目标变量"]').selectOption(vGreet); await p.waitForTimeout(160)
  await setNative(p, p.locator('.inspector .inter-detail input.ctrl-input').last(), '已签到')
  // 双击头像 → toggleVariable loggedIn
  await art(p, 'home-avatar').click(); await p.waitForTimeout(220)
  await p.locator('.inspector [data-action="toggleVariable"]').click(); await p.waitForTimeout(200)
  await p.locator('.inspector [data-trigger="doubleClick"]').click(); await p.waitForTimeout(180)
  const tv = p.locator('.inspector select[aria-label="目标变量"]'); await tv.selectOption(vLogin); await p.waitForTimeout(160)
  // 导入按钮原 toast → 改为 hover + 条件 loggedIn truthy
  await art(p, 'home-import').click(); await p.waitForTimeout(240)
  await p.locator('.inspector [data-trigger="hover"]').click(); await p.waitForTimeout(180)
  await p.locator('.inspector .condition-toggle input').check(); await p.waitForTimeout(200)
  await p.locator('.inspector select[aria-label="条件变量"]').selectOption(vLogin); await p.waitForTimeout(160)
  await p.locator('.inspector select[aria-label="条件运算符"]').selectOption('truthy'); await p.waitForTimeout(180)
  // 标题 → 打开右侧抽屉，目标是进度卡片
  await art(p, 'home-title').click(); await p.waitForTimeout(220)
  await p.locator('.inspector [data-action="openOverlay"]').click(); await p.waitForTimeout(220)
  await p.locator('.inspector select[aria-label="浮层目标图层"]').selectOption('home-progress'); await p.waitForTimeout(160)
  await p.locator('.inspector [data-overlay-mode="drawerRight"]').click(); await p.waitForTimeout(180)
  // 进度卡片 → 关闭浮层
  await art(p, 'home-progress').click(); await p.waitForTimeout(220)
  await p.locator('.inspector [data-action="closeOverlay"]').click(); await p.waitForTimeout(200)
  // 课程卡导航 → zoom 转场
  await art(p, 'home-course-math').click(); await p.waitForTimeout(240)
  await p.locator('.inspector select[aria-label="转场动画"]').selectOption('zoom'); await p.waitForTimeout(180)
  const dur = p.locator('.inspector input[aria-label="转场动画时长"]'); await setNative(p, dur, 900)
  await p.waitForTimeout(820)
  const saved = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem('wanwei-canvas:projects:v1') || 'null'); const els = d?.projects?.[0]?.pages?.[0]?.elements || []; return { vars: d?.projects?.[0]?.variables?.length, byId: Object.fromEntries(els.map((e) => [e.id, e.interaction])) } })
  if (!saved.byId['home-course-math'] || saved.byId['home-course-math'].transition !== 'zoom') console.log('DEBUG_SAVED', JSON.stringify(saved.byId['home-course-math']), 'vars', saved.vars)
  assert(saved.vars === 2, '变量未写入工程')
  assert(saved.byId['home-brand-mark'].action === 'setVariable' && saved.byId['home-brand-mark'].trigger === 'longPress', '长按写变量配置失败')
  assert(saved.byId['home-avatar'].action === 'toggleVariable' && saved.byId['home-avatar'].trigger === 'doubleClick', '双击取反配置失败')
  assert(saved.byId['home-import'].trigger === 'hover' && saved.byId['home-import'].condition?.variableId === vLogin && saved.byId['home-import'].condition?.op === 'truthy', '悬停条件配置失败')
  assert(saved.byId['home-title'].action === 'openOverlay' && saved.byId['home-title'].overlayMode === 'drawerRight' && saved.byId['home-title'].targetId === 'home-progress', '抽屉浮层配置失败')
  assert(saved.byId['home-progress'].action === 'closeOverlay', '关闭浮层配置失败')
  assert(saved.byId['home-course-math'].transition === 'zoom' && saved.byId['home-course-math'].duration === 900, '转场配置失败')
  await p.screenshot({ path: path.join(OUT, '09-交互面板-转场配置.png') })
  return { variables: 2, triggers: ['longPress', 'doubleClick', 'hover', 'click×2'], actions: ['setVariable', 'toggleVariable', 'toast+condition', 'openOverlay', 'closeOverlay', 'navigate'] }
})

let htmlPath = ''
await step('原型运行时：变量初始值、长按/双击触发、条件分支、实时文本绑定与右侧抽屉', async () => {
  await p.locator('.mode-switch button', { hasText: '原型' }).click(); await p.waitForTimeout(850)
  assert((await p.locator('[data-proto-vars]').count()) === 1, '原型未显示运行变量')
  const getVar = (id) => p.locator(`[data-proto-var="${id}"] em`).innerText()
  assert((await getVar(vGreet)) === '游客' && (await getVar(vLogin)) === 'false', '变量初始值不对')
  assert((await p.locator('.proto-artboard > [data-el-id="home-section-title"] .lc-content').innerText()).includes('游客'), '文本绑定未显示变量初始值')
  // 条件未满足：悬停导入不应弹 Toast
  await p.locator('.proto-artboard > [data-el-id="home-import"]').hover(); await p.waitForTimeout(360)
  assert((await p.locator('.proto-toast').count()) === 0, '条件不满足时不应触发成功 Toast')
  // 双击头像取反 loggedIn
  await p.locator('.proto-artboard > [data-el-id="home-avatar"]').dblclick(); await p.waitForTimeout(260)
  assert((await getVar(vLogin)) === 'true','双击未把 loggedIn 取反为 true: ' + await getVar(vLogin))
  // 长按品牌标识 620ms 写入问候语
  const bb = await p.locator('.proto-artboard > [data-el-id="home-brand-mark"]').boundingBox()
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(760); await p.mouse.up(); await p.waitForTimeout(260)
  assert((await getVar(vGreet)) === '已签到', '长按未写入变量: ' + await getVar(vGreet))
  assert((await p.locator('.proto-artboard > [data-el-id="home-section-title"] .lc-content').innerText()).includes('已签到'), '变量更新后绑定文本未实时刷新')
  // 条件已满足：移动到别处再悬停导入
  await p.mouse.move(80, 760); await p.waitForTimeout(120)
  await p.locator('.proto-artboard > [data-el-id="home-import"]').hover(); await p.waitForTimeout(320)
  const toast = await p.locator('.proto-toast').innerText()
  assert(toast.includes('导入课表入口'), '条件满足后悬停未弹出 Toast: ' + toast)
  // 打开右侧抽屉
  await p.locator('.proto-artboard > [data-el-id="home-title"]').click(); await p.waitForTimeout(420)
  assert((await p.locator('.proto-overlay-layer[data-proto-overlay="drawerRight"]').count()) === 1, '未出现右侧抽屉浮层')
  assert((await p.locator('.proto-overlay-panel[data-overlay-root="home-progress"]').count()) === 1, '抽屉里不是目标进度卡片')
  assert((await p.locator('.proto-artboard > [data-el-id="home-progress"]').count()) === 0, '浮层目标不应同时出现在主页面')
  await p.waitForTimeout(260); await p.screenshot({ path: path.join(OUT, '10-原型运行-变量绑定与右侧抽屉.png') })
  await p.locator('.proto-overlay-panel [data-el-id="home-progress"]').click(); await p.waitForTimeout(320)
  assert((await p.locator('.proto-overlay-layer').count()) === 0, '点击关闭按钮未收起抽屉')
  // 页面转场
  await p.locator('.proto-artboard > [data-el-id="home-course-math"]').click(); await p.waitForTimeout(120)
  assert((await p.locator('.proto-artboard').getAttribute('data-proto-page')) === 'page-detail', '课程卡未跳转详情页')
  assert((await p.locator('.proto-artboard').getAttribute('data-anim')) === 'zoom' && (await p.locator('.proto-artboard').evaluate((el) => getComputedStyle(el).animationName)) === 'protoZoom', 'zoom 转场动画未真正运行')
  await p.waitForTimeout(950)
  // 回设计并导出
  await p.locator('.proto-dock button.is-primary').click(); await p.waitForTimeout(520)
  await p.locator('.export-btn').click(); await p.waitForTimeout(220)
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 15000 }), p.locator('.export-item', { hasText: 'HTML 原型' }).click()])
  htmlPath = path.join(OUT, '高级交互验证.html'); await dl.saveAs(htmlPath)
  assert(fs.existsSync(htmlPath) && fs.statSync(htmlPath).size > 100000, '导出 HTML 文件异常')
  return { initial: ['游客', 'false'], after: ['已签到', 'true'], conditionalHover: toast.trim(), overlay: 'drawerRight → 点击关闭', transition: 'protoZoom', exportKB: Math.round(fs.statSync(htmlPath).size / 1024) }
})

await step('独立 HTML 导出物实测：条件悬停、双击变量、长按插值绑定、抽屉开关与缩放转场全部脱离编辑器运行', async () => {
  const ep = await c5.ctx.newPage(); const errs = []; ep.on('pageerror', (e) => errs.push(e.message))
  await ep.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' }); await ep.waitForTimeout(750)
  const home = '[data-page="page-home"]'
  const bound = ep.locator(`${home} [data-el-id="home-section-title"]`)
  assert((await bound.innerText()).includes('游客'), '导出物初始绑定文本不是游客: ' + await bound.innerText())
  await ep.locator(`${home} [data-el-id="home-import"]`).hover(); await ep.waitForTimeout(350)
  assert(!(await ep.locator('#export-toast').getAttribute('class')).includes('is-show'), '导出物条件不满足时不应弹出 Toast')
  await ep.locator(`${home} [data-el-id="home-avatar"]`).dblclick(); await ep.waitForTimeout(240)
  const bb = await ep.locator(`${home} [data-el-id="home-brand-mark"]`).boundingBox()
  await ep.mouse.move(bb.x + 8, bb.y + 8); await ep.mouse.down(); await ep.waitForTimeout(760); await ep.mouse.up(); await ep.waitForTimeout(280)
  assert((await bound.innerText()).includes('已签到'), '导出物长按写入变量后绑定文本未更新: ' + await bound.innerText())
  await ep.mouse.move(40, 760); await ep.waitForTimeout(120)
  await ep.locator(`${home} [data-el-id="home-import"]`).hover(); await ep.waitForTimeout(320)
  assert((await ep.locator('#export-toast').getAttribute('class')).includes('is-show') && (await ep.locator('#export-toast').innerText()).includes('导入课表入口'), '导出物条件悬停 Toast 未出现')
  await ep.locator(`${home} [data-el-id="home-title"]`).click(); await ep.waitForTimeout(380)
  assert((await ep.locator('.export-overlay-layer .export-overlay-panel.export-ov-in-drawerRight').count()) === 1, '导出物未渲染右侧抽屉')
  await ep.screenshot({ path: path.join(OUT, '11-导出HTML-抽屉浮层与动态变量.png') })
  await ep.locator('.export-overlay-layer [data-el-id="home-progress"]').click(); await ep.waitForTimeout(260)
  assert((await ep.locator('.export-overlay-layer').count()) === 0, '导出物点击浮层目标未关闭抽屉')
  await ep.locator(`${home} [data-el-id="home-course-math"]`).click(); await ep.waitForTimeout(90)
  const anim = await ep.evaluate(() => { const shell = document.querySelector('.export-page[data-page="page-detail"]').parentElement; return { visible: !!shell.offsetParent || getComputedStyle(shell).display !== 'none', cls: shell.className, name: getComputedStyle(shell).animationName } })
  assert(anim.cls.includes('export-anim-zoom') && anim.name === 'expZoom', '导出物未执行 zoom 页面转场: ' + JSON.stringify(anim))
  assert((await ep.locator('[data-page="page-detail"]').isVisible()), '导出物未显示详情页')
  await ep.waitForTimeout(950); assert(errs.length === 0, '导出物运行时错误: ' + errs.join(';'))
  await ep.close(); return { html: path.basename(htmlPath), boundAfter: '已签到', overlay: 'right drawer opened / closed', animation: anim.name }
})
assert(c5.errors.length === 0, '高级交互上下文出现错误: ' + c5.errors.join(';'))
await c5.ctx.close()

await browser.close()
console.log('\nSUMMARY', JSON.stringify({ passed: results.filter((r) => r.ok).length, failed }))
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ results }, null, 2))
process.exit(failed ? 1 : 0)
