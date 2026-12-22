// 万维画布 · 风格大扩展验收（24 主题 / 52 实视效 / 元素级样式工坊 / 导出链路）
// 只操作本机 dist/index.html 与浏览器 localStorage；不会访问或修改线上 8092。
import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const root = process.cwd()
const dist = pathToFileURL(path.resolve('dist/index.html')).href
const OUT = path.resolve('shots/style-expansion')
fs.mkdirSync(OUT, { recursive: true })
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
const wait = (ms) => page.waitForTimeout(ms)
const results = []
let failed = 0
function assert(cond, msg) { if (!cond) throw new Error(msg) }
async function step(name, fn) {
  try {
    const info = await fn()
    results.push({ name, ok: true, info: info ?? '' })
    console.log('PASS', name, info === undefined ? '' : typeof info === 'string' ? info : JSON.stringify(info))
  } catch (e) {
    failed++
    results.push({ name, ok: false, info: e.message })
    console.log('FAIL', name, e.message)
    try { await page.screenshot({ path: path.join(OUT, `fail-${failed}.png`) }) } catch {}
  }
}

// 直接从源码打包元数据（只在内存里）用于逐项对照 UI 渲染结果
async function loadMeta(entry) {
  const built = await build({ entryPoints: [path.resolve(entry)], bundle: true, format: 'esm', write: false, platform: 'node', logLevel: 'silent' })
  const code = Buffer.from(built.outputFiles[0].text, 'utf8').toString('base64')
  return import(`data:text/javascript;base64,${code}`)
}
const { THEMES } = await loadMeta('src/lowcode/themes.ts')
const { EFFECTS, EFFECT_GROUPS, EFFECT_MAP } = await loadMeta('src/lowcode/effects.ts')

await page.goto(dist, { waitUntil: 'load' })
await wait(1000)

/* ═══════════════ 一、视效库：53 张卡片逐一点击验证 ═══════════════ */
await page.locator('.rail-item', { hasText: '视效' }).click()
await wait(500)

await step('视效库扩容：52 种真实视效 + 原始质感，6 大分组与搜索可用', async () => {
  const tiles = await page.locator('.fx-tile').count()
  const groups = await page.locator('.fx-group-head').allInnerTexts()
  assert(EFFECTS.length === 53, '源码元数据应 53 条，实际 ' + EFFECTS.length)
  assert(EFFECTS.filter((e) => e.id !== 'none').length === 52, '应有 52 种真实视效')
  assert(tiles === 53, '界面应渲染 52 个真实视效卡片 + 1 个原始质感，实际 ' + tiles)
  assert(groups.length === 7, '应为基础 + 6 个分组，实际 ' + groups.length + ' ' + groups)
  for (const g of ['玻璃与通透', '立体与材质', '光感与色彩', '风格与复古', '肌理与工艺', '动态与氛围']) assert(groups.some((x) => x.includes(g)), '缺少分组 ' + g)
  const panelText = await page.locator('.effects-panel .panel-sub').innerText()
  const count = await page.locator('.effects-panel .panel-count').innerText()
  assert(count === '52', '面板角标应显示 52，实际 ' + count)
  const search = page.locator('.fx-search input')
  await search.fill('木纹')
  await wait(180)
  assert((await page.locator('.fx-tile').count()) === 1 && (await page.locator('.fx-tile-name').innerText()).includes('温润木纹'), '搜索木纹未精确命中')
  await search.fill('不存在的材质zzz')
  await wait(160)
  assert((await page.locator('.fx-tile').count()) === 0 && (await page.locator('.fx-no-result').count()) === 1, '空搜索没有友好提示')
  await search.fill('')
  await wait(220)
  assert((await page.locator('.fx-tile').count()) === 53, '清空搜索未恢复全部')
  return { cards: tiles, actualEffects: tiles - 1, groups: groups.length, count }
})

await step('逐一点击全部 52 种视效：每一种都真实改变选中元素的计算样式且只作用于该元素', async () => {
  // 滚回画布选中一个课程卡片
  await page.locator('.artboard [data-el-id="home-course-math"]').click()
  await wait(250)
  const selId = 'home-course-math'
  const signature = async (id) => page.evaluate((eid) => {
    const el = document.querySelector(`.artboard [data-el-id="${eid}"]`)
    const c = el.querySelector(':scope > .lc-content')
    const cs = getComputedStyle(el)
    const ct = getComputedStyle(c)
    const b = getComputedStyle(el, '::before')
    const a = getComputedStyle(el, '::after')
    return {
      cls: el.className,
      outer: [cs.boxShadow, cs.backgroundImage, cs.backgroundColor, cs.filter, cs.animationName, cs.backdropFilter, cs.borderRadius, cs.textShadow].join('|'),
      before: [b.content, b.backgroundImage, b.boxShadow, b.animationName, b.filter, b.opacity, b.borderTopColor].join('|'),
      after: [a.content, a.backgroundImage, a.boxShadow, a.animationName, a.filter, a.opacity, a.mixBlendMode].join('|'),
      content: [ct.animationName, ct.filter, ct.opacity, ct.color, ct.transform].join('|'),
    }
  }, id)
  const tiles = page.locator('.fx-tile')
  const total = await tiles.count()
  const base = await signature(selId)
  const beforeCounts = await page.evaluate(() => { const m = {}; for (const el of document.querySelectorAll('.artboard .lc-el')) for (const c of el.classList) if (c.startsWith('fx-') && c !== 'fx-demo') m[c] = (m[c] || 0) + 1; return m })
  const rows = []
  // 先把选中的元素恢复原始质感（当前本来就是 none）
  let checked = 0
  for (let i = 0; i < total; i++) {
    const tile = tiles.nth(i)
    const demoCls = (await tile.locator('.fx-demo').getAttribute('class')) || ''
    const tokens = demoCls.split(/\s+/).filter((t) => t.startsWith('fx-') && t !== 'fx-demo')
    const id = tokens.length ? tokens[0].slice(3) : 'none'
    const meta = EFFECT_MAP[id]
    assert(!!meta, '卡片 demo 的 fx id 不在元数据里: ' + id)
    await tile.click()
    await wait(42)
    const sig = await signature(selId)
    const clsHit = id === 'none' ? !/ fx-/.test(sig.cls) : sig.cls.split(/\s+/).includes(`fx-${id}`)
    assert(clsHit, `点击「${meta.name}」后外壳类名不对: ${sig.cls}`)
    const changed = ['outer', 'before', 'after', 'content'].some((k) => sig[k] !== base[k])
    if (id === 'none') assert(!changed, '原始质感应完全等于基线')
    else assert(changed, `「${meta.name}」(${id}) 点击后计算样式与基线完全相同，视效未真实生效`)
    // 只作用于选中元素
    const countOnOthers = await page.locator(`.artboard .lc-el.fx-${id}:not([data-el-id="${selId}"])`).count()
    const existed = beforeCounts['fx-' + id] || 0
    if (id !== 'none') assert(countOnOthers === existed, `「${meta.name}」扩散到了其他元素：之前已有 ${existed} 个，现在其他元素有 ${countOnOthers} 个`)
    rows.push({ id, name: meta.name, group: meta.group, motion: !!meta.motion, signal: changed })
    if (id !== 'none') checked++
  }
  // 正确还原
  await tiles.nth(0).click()
  await wait(220)
  const back = await signature(selId)
  const diffKeys = ['outer', 'before', 'after', 'content'].filter((k) => back[k] !== base[k])
  assert(!/ fx-/.test(back.cls) && diffKeys.length === 0, '还原原始质感后仍有残留 [' + diffKeys.join(',') + '] ' + JSON.stringify(Object.fromEntries(diffKeys.map((k) => [k, { base: base[k], back: back[k] }]))).slice(0, 900))
  assert(checked === 52, '实际验证到 ' + checked + ' 种')
  fs.writeFileSync(path.join(OUT, 'effects-matrix.json'), JSON.stringify({ total: checked, groups: EFFECT_GROUPS, rows }, null, 2))
  // 截一张新分组在视效库里的实际界面
  await page.locator('.fx-search input').fill('木纹')
  await wait(250)
  await page.screenshot({ path: path.join(OUT, '01-视效库-搜索木纹.png') })
  await page.locator('.fx-search input').fill('')
  await wait(200)
  return { tested: checked, allChanged: rows.filter((r) => r.signal).length, motion: rows.filter((r) => r.motion).length, ids: [...new Set(rows.map((r) => r.id))].length }
})

/* ═══════════════ 二、样式工坊：逐项真实操作 ═══════════════ */
await page.locator('.artboard [data-el-id="home-course-math"]').click()
await wait(250)
await page.locator('.insp-tab', { hasText: '样式' }).click()
await wait(350)

const getEl = (id = 'home-course-math') => page.evaluate((eid) => {
  const el = document.querySelector(`.artboard [data-el-id="${eid}"]`)
  const child = el.querySelector(':scope > .lc-content > :first-child')
  const anyText = el.querySelector('.lc-content strong, .lc-content span, .lc-content div')
  const cs = getComputedStyle(el)
  const cc = getComputedStyle(child)
  return {
    cls: el.className,
    visual: el.getAttribute('data-visual'),
    bg: cc.backgroundColor,
    bgImg: cc.backgroundImage,
    color: anyText ? getComputedStyle(anyText).color : null,
    track: getComputedStyle(anyText).letterSpacing,
    radius: cs.borderRadius,
    border: [cs.borderTopWidth, cs.borderTopStyle, cs.borderTopColor].join(' '),
    shadow: cs.boxShadow,
    filter: cs.filter,
    transform: cs.transform,
    blend: cs.mixBlendMode,
    backdrop: cs.backdropFilter,
    fx: [...el.classList].filter((c) => c.startsWith('fx-') && c !== 'fx-demo'),
  }
}, id)

async function setRange(testId, value) {
  const input = page.locator(`[data-visual-control="${testId}"] input[type=range]`)
  await input.evaluate((el, v) => {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
    setter.call(el, String(v))
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new Event('change', { bubbles: true }))
  }, value)
  await wait(90)
}

let originalRadius = null
await step('样式工坊：面板结构、作用域与填充/文字/字距', async () => {
  const sections = await page.locator('[data-visual-section]').evaluateAll((els) => els.map((e) => e.dataset.visualSection))
  assert(sections.join(',') === 'paint,stroke,shadow,filters,motion', '分组不完整: ' + sections)
  assert((await page.locator('.vs-actions button').count()) === 3, '应复制/粘贴/清空三个动作')
  originalRadius = (await getEl()).radius
  await page.locator('.vs-swatch[aria-label="填充 薄荷"]').click(); await wait(130)
  let d = await getEl()
  assert(d.cls.includes('has-v-fill') && d.visual === 'custom' && d.bg === 'rgb(220, 245, 236)' && d.bgImg === 'none', '纯色填充未生效: ' + JSON.stringify(d).slice(0, 240))
  const peers = await page.locator('.artboard .lc-el.has-v-fill').count()
  assert(peers === 1, '填充不应扩散到其他元素: ' + peers)
  await page.locator('.vs-grad[aria-label="渐变 蜜桃汽水"]').click(); await wait(130)
  d = await getEl()
  assert(d.bgImg.includes('linear-gradient') && d.bgImg.includes('rgb(255, 227, 209)'), '渐变填充未生效: ' + d.bgImg.slice(0, 180))
  assert((await page.locator('.vs-grad[aria-label="渐变 蜜桃汽水"]').getAttribute('aria-pressed')) === 'true', '渐变按钮选中态不对')
  // 自定义 CSS 文本填充（与取色器同一入口）
  const code = page.locator('.vs-code-input')
  await code.fill('linear-gradient(120deg, #d1fae5, #bfdbfe, #ede9fe)'); await wait(140)
  d = await getEl()
  assert(d.bgImg.includes('linear-gradient') && d.bgImg.includes('rgb(209, 250, 229)'), '手输 CSS 渐变未生效: ' + d.bgImg.slice(0, 160))
  await page.locator('.vs-swatch[aria-label="填充 纯白"]').click(); await wait(120)
  d = await getEl()
  assert(d.bg === 'rgb(255, 255, 255)', '填充切回纯色失败: ' + d.bg)
  await page.locator('.vs-swatch-text[aria-label="文字 纯白"]').click(); await wait(130)
  d = await getEl()
  assert(d.cls.includes('has-v-color') && d.color === 'rgb(255, 255, 255)', '文字颜色覆盖失败: ' + d.color)
  await page.locator('.vs-swatch[aria-label="文字 墨色"]').click(); await wait(120)
  d = await getEl()
  assert(d.color === 'rgb(30, 43, 39)', '文字墨色未生效: ' + d.color)
  await setRange('letterSpacing', 0.12)
  d = await getEl()
  assert(parseFloat(d.track) > 1 && d.cls.includes('has-v-track'), '字距覆盖失败: ' + d.track)
  await page.screenshot({ path: path.join(OUT, '02-样式工坊-实时覆盖.png') })
  return { sections, peers, color: d.color, track: d.track }
})

await step('样式工坊：圆角、描边、八种阴影、六项滤镜、变形与混合', async () => {
  await setRange('radius', 28)
  let d = await getEl()
  assert(d.radius === '28px', '圆角覆盖失败: ' + d.radius)
  await setRange('borderWidth', 3)
  await page.locator('.vs-seg button[title="虚线"]').click(); await wait(100)
  await page.locator('.vs-swatch-ring[aria-label="描边 鎏金"]').click(); await wait(120)
  d = await getEl()
  assert(d.border === '3px dashed rgb(201, 161, 95)', '描边不生效: ' + d.border)
  const shadowCount = await page.locator('.vs-shadow-tile').count()
  assert(shadowCount === 8, '阴影配方应 8 个，实际 ' + shadowCount)
  // 逐个点选，确认 8 个都改变 box-shadow
  const seenShadow = new Set()
  for (let i = 0; i < shadowCount; i++) {
    await page.locator('.vs-shadow-tile').nth(i).click(); await wait(85)
    const s = (await getEl()).shadow
    assert(s && s !== 'none', '第 ' + i + ' 个阴影配方未生效')
    seenShadow.add(s)
  }
  assert(seenShadow.size === 8, '八种阴影计算值应互不相同，实际 ' + seenShadow.size)
  // 当前落在最后一个「高光玻璃影」
  await page.locator('.vs-shadow-tile[aria-label="阴影 悬浮"]').click(); await wait(100)
  d = await getEl()
  assert(d.shadow.includes('rgba(15, 23, 42, 0.1)') || d.shadow.includes('rgba(15, 23, 42, 0.3)'), '指定悬浮阴影失败: ' + d.shadow.slice(0, 160))
  await setRange('brightness', 1.16); await setRange('contrast', 1.1); await setRange('saturate', 1.28)
  await setRange('hueRotate', 24); await setRange('grayscale', 0.18); await setRange('blur', 1)
  d = await getEl()
  for (const token of ['brightness(1.16)', 'contrast(1.1)', 'saturate(1.28)', 'grayscale(0.18)', 'blur(1px)', 'hue-rotate(24deg)']) assert(d.filter.includes(token), '滤镜缺 ' + token + '，实际 ' + d.filter)
  await setRange('scale', 1.06); await setRange('skewX', -4); await setRange('skewY', 2); await setRange('backdropBlur', 8)
  await page.locator('select[aria-label="图层混合模式"]').selectOption('multiply'); await wait(130)
  d = await getEl()
  assert(d.blend === 'multiply' && d.transform !== 'none' && /matrix\(/.test(d.transform), '变形/混合未生效: ' + JSON.stringify({ t: d.transform, b: d.blend }))
  assert(d.backdrop.includes('blur(8px)'), '背景模糊未生效: ' + d.backdrop)
  const count = await page.locator('.vs-hero .vs-count').innerText()
  assert(count.includes('项'), '自定义项数徽标未更新: ' + count)
  await page.screenshot({ path: path.join(OUT, '03-样式工坊-完整质感.png') })
  return { radius: d.radius, border: d.border, shadows: seenShadow.size, filter: d.filter, transform: d.transform, blend: d.blend, backdrop: d.backdrop, count }
})

await step('样式工坊：清空 → Ctrl+Z 撤销恢复 → 复制视效与样式 → 粘贴到另一个元素不串内容', async () => {
  // 先给当前元素加一个视效，再复制整包样式
  await page.locator('.insp-tab', { hasText: '视效' }).click(); await wait(300)
  await page.locator('.effect-inspector .fx-tile').filter({ has: page.locator('.fx-demo.fx-iridescent') }).first().click(); await wait(220)
  await page.locator('.insp-tab', { hasText: '样式' }).click(); await wait(300)
  const before = await getEl()
  assert(before.cls.includes('has-v-fill') && before.fx.includes('fx-iridescent'), '复制前状态不完整')
  await page.locator('.vs-actions button', { hasText: '清空' }).click(); await wait(220)
  let cleared = await getEl()
  assert(!cleared.cls.includes('has-v-fill') && cleared.visual === null && cleared.radius === originalRadius && cleared.fx.includes('fx-iridescent'), '清空应只移除 visual、保留视效: ' + JSON.stringify(cleared).slice(0, 260))
  await page.keyboard.press('Control+z'); await wait(280)
  let restored = await getEl()
  assert(restored.cls.includes('has-v-fill') && restored.border === before.border && restored.filter === before.filter && restored.transform === before.transform && restored.shadow === before.shadow, 'Ctrl+Z 未完整撤销清空操作')
  await page.locator('.vs-actions button', { hasText: '复制样式' }).click(); await wait(180)
  // 选中另一个元素：原先高级样式只应留在原元素
  await page.locator('.artboard [data-el-id="home-title"]').click(); await wait(300)
  let other = await getEl('home-title')
  assert(!other.cls.includes('has-visual') && other.visual === null, '未粘贴前另一个元素不应带样式')
  await page.locator('.vs-actions button', { hasText: '粘贴样式' }).click(); await wait(300)
  other = await getEl('home-title')
  assert(other.cls.includes('has-v-fill') && other.cls.includes('has-v-color') && other.fx.includes('fx-iridescent'), '粘贴后未获得视效与覆盖: ' + other.cls)
  assert(other.radius === '28px' && other.border === before.border && other.filter === before.filter, '粘贴的样式数值不一致')
  const titleText = await page.locator('.artboard [data-el-id="home-title"] .lc-content').innerText()
  assert(titleText.includes('我的课表'), '粘贴样式不应改变内容')
  const originalStill = await getEl('home-course-math')
  assert(originalStill.cls.includes('has-v-fill') && originalStill.radius === '28px', '复制到别处后原元素样式不应消失')
  // 新元素清空，不影响原元素
  await page.locator('.vs-actions button', { hasText: '清空' }).click(); await wait(180)
  other = await getEl('home-title')
  assert(!other.cls.includes('has-v-fill') && other.fx.includes('fx-iridescent'), '新元素清空后原元素不应受影响')
  const originalStill2 = await getEl('home-course-math')
  assert(originalStill2.cls.includes('has-v-fill') && originalStill2.radius === '28px', '清空新元素误伤了原元素')
  await page.locator('.artboard [data-el-id="home-course-math"]').click(); await wait(300)
  await page.screenshot({ path: path.join(OUT, '04-样式工坊-风格化主卡片.png') })
  return { copied: 'visual + fx', pastedTo: 'home-title', untouchedOriginal: true, titleText: titleText.replace(/\s+/g, ' ').slice(0, 20) }
})

await step('持久化：自动保存后刷新，visual 全字段与 fx 原样恢复', async () => {
  await wait(950)
  const saved = await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('wanwei-canvas:projects:v1'))
    const p = d.projects.find((x) => x.id === d.currentProjectId)
    const pg = p.pages.find((x) => x.id === d.currentPageId)
    return pg.elements.find((e) => e.id === 'home-course-math').visual
  })
  assert(saved && saved.fill === '#ffffff' && saved.textColor === '#1e2b27' && saved.radius === 28 && saved.borderWidth === 3 && saved.borderStyle === 'dashed' && saved.shadow === 'float', '落盘字段不全: ' + JSON.stringify(saved))
  assert(saved.letterSpacing === 0.12 && saved.brightness === 1.16 && saved.blur === 1 && saved.hueRotate === 24 && saved.scale === 1.06 && saved.skewX === -4 && saved.backdropBlur === 8 && saved.blend === 'multiply', '滤镜/变形字段未完整保存')
  await page.reload({ waitUntil: 'load' }); await wait(1050)
  await page.locator('.artboard [data-el-id="home-course-math"]').click(); await wait(220)
  await page.locator('.insp-tab', { hasText: '样式' }).click(); await wait(320)
  const after = await getEl()
  assert(after.cls.includes('has-v-fill') && after.fx.includes('fx-iridescent') && after.radius === '28px' && after.border === '3px dashed rgb(201, 161, 95)' && after.filter === 'brightness(1.16) contrast(1.1) saturate(1.28) grayscale(0.18) blur(1px) hue-rotate(24deg)', '刷新后视觉未还原: ' + JSON.stringify(after).slice(0, 300))
  const count = await page.locator('.vs-hero .vs-count').innerText()
  return { savedKeys: Object.keys(saved).length, afterReload: count }
})

await step('独立 HTML 导出：内联 52 种视效与样式工坊规则，打开导出物后主卡片样式仍在', async () => {
  await page.locator('.export-btn').click(); await wait(220)
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 15000 }),
    page.locator('.export-item', { hasText: '导出 HTML 原型' }).click(),
  ])
  const file = path.join(OUT, '扩展样式验证-原型.html')
  await download.saveAs(file)
  const html = fs.readFileSync(file, 'utf8')
  for (const marker of ['.fx-wood{', '.fx-stardust{', '.fx-papercut{', '.fx-ripple{', '.lc-el.has-v-fill>.lc-content>:first-child', '.lc-el.has-v-color>.lc-content *', '[data-theme-font] .lc-el .lc-content']) assert(html.includes(marker), '导出 HTML 缺少样式规则: ' + marker)
  const ep = await context.newPage()
  const eerrs = []
  ep.on('pageerror', (e) => eerrs.push(e.message))
  await ep.goto(pathToFileURL(file).href, { waitUntil: 'load' }); await ep.waitForTimeout(700)
  const out = await ep.evaluate(() => {
    const el = document.querySelector('.export-page [data-el-id="home-course-math"]')
    const cs = getComputedStyle(el)
    const child = el.querySelector(':scope > .lc-content > :first-child')
    return { cls: el.className, visual: el.dataset.visual, bg: getComputedStyle(child).backgroundColor, radius: cs.borderRadius, border: cs.borderTopStyle + ' ' + cs.borderTopColor, filter: cs.filter, blend: cs.mixBlendMode, radiusText: getComputedStyle(el.querySelector('.lc-content')).borderRadius }
  })
  assert(out.cls.includes('has-v-fill') && out.cls.includes('has-v-color') && out.visual === 'custom' && out.cls.includes('fx-iridescent'), '导出物没有保留样式类/视效: ' + out.cls)
  assert(out.bg === 'rgb(255, 255, 255)' && out.radius === '28px' && out.border.includes('dashed rgb(201, 161, 95)') && out.filter.includes('brightness(1.16)') && out.blend === 'multiply', '导出物计算样式不对: ' + JSON.stringify(out))
  assert(eerrs.length === 0, '导出物报错: ' + eerrs.join(';'))
  await ep.screenshot({ path: path.join(OUT, '05-导出HTML-样式保留.png') })
  await ep.close()
  return { htmlKB: Math.round(html.length / 1024), exportedClass: out.cls.split(/\s+/).filter((x) => x.startsWith('has-') || x.startsWith('fx-')).join(' ') }
})

/* ═══════════════ 三、主题库：24 套逐一真实切换 + 回切可逆 ═══════════════ */
// 主题验收使用独立浏览器上下文：不受上面样式工坊对示例项目的本地修改影响
const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true })
const p2 = await ctx2.newPage()
p2.on('pageerror', (e) => errors.push('[theme pageerror] ' + e.message))
p2.on('console', (m) => { if (m.type() === 'error') errors.push('[theme console] ' + m.text()) })
await p2.goto(dist, { waitUntil: 'load' }); await p2.waitForTimeout(1000)
await p2.locator('.rail-item', { hasText: '主题' }).click(); await p2.waitForTimeout(500)

await step('主题库扩容：24 套主题、6 大风格家族筛选数量准确', async () => {
  assert(THEMES.length === 24, '源码应 24 套主题，实际 ' + THEMES.length)
  const cards = await p2.locator('.theme-card strong').allInnerTexts()
  assert(cards.length === 24 && new Set(cards).size === 24, '界面应显示 24 张唯一主题卡: ' + cards.length)
  for (const t of THEMES) assert(cards.includes(t.name), '缺少主题: ' + t.name)
  const chips = p2.locator('.theme-families button')
  const labels = await chips.allInnerTexts()
  assert(labels.length === 7 && labels[0].includes('全部'), '家族筛选应有 全部 + 6: ' + JSON.stringify(labels))
  const seen = {}
  for (let i = 1; i < 7; i++) {
    const txt = labels[i]
    const name = txt.replace(/[0-9]/g, '').trim()
    await chips.nth(i).click(); await p2.waitForTimeout(180)
    const n = await p2.locator('.theme-card').count()
    const expected = name === '全部' ? 24 : THEMES.filter((t) => t.family === name).length
    assert(n === expected && expected > 0, `家族「${name}」应有 ${expected} 套，实际 ${n}`)
    seen[name] = n
    if (name === '自然东方' || name === '暗色奢华') await p2.screenshot({ path: path.join(OUT, `06-主题库-${name}.png`) })
  }
  await chips.nth(0).click(); await p2.waitForTimeout(180)
  return seen
})

const themeReport = []
await step('逐一应用 24 套主题：墨色、字体、材质配方真实生效，最后切回松间纸感完全可逆', async () => {
  const getThemeState = () => p2.evaluate(() => {
    const art = document.querySelector('.artboard')
    const title = document.querySelector('.artboard [data-el-id="home-title"] .lc-content > div')
    const btn = document.querySelector('.artboard [data-el-id="home-course-math"]')
    return {
      active: document.querySelector('.theme-card.is-active strong')?.textContent,
      bg: art.style.background,
      fontAttr: art.getAttribute('data-theme-font'),
      titleFont: title ? getComputedStyle(title).fontFamily : '',
      titleColor: title ? getComputedStyle(title).color : '',
      cardCls: btn ? btn.className : '',
      statusColor: getComputedStyle(document.querySelector('.artboard [data-el-id="home-status"] .lc-content > div')).color,
      primaryVar: getComputedStyle(document.documentElement).getPropertyValue('--moss').trim(),
    }
  })
  const hexRgb = (hex) => { const h = hex.replace('#', ''); return `rgb(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)})` }
  const normalizeSaved = async () => JSON.parse(await p2.evaluate(() => {
    const raw = localStorage.getItem('wanwei-canvas:projects:v1')
    return raw ? JSON.stringify(JSON.parse(raw), (k, v) => (k === 'updatedAt' || k === 'savedAt' ? 0 : v)) : 'null'
  }))
  // 以 wanwei 为基准固定点（经过一次主题解析后的规范形态）
  await p2.locator('.theme-card').nth(0).click()
  await p2.waitForTimeout(950)
  const baseline = await normalizeSaved()
  assert(baseline && baseline.projects?.length >= 3, '未读到自动保存的项目')
  const shotNames = new Set(['曜石鎏金', '赛博夜城', '千禧银蓝', '樱雾初春', '瑞士国际主义', '国潮朱砂', '蒸汽波落日', '极简人文'])
  const wantedShots = new Set(['obsidian', 'cyber', 'y2k', 'sakura', 'swiss', 'guochao', 'vaporwave'])
  for (let i = 0; i < THEMES.length; i++) {
    const t = THEMES[i]
    await p2.locator('.theme-card').nth(i).click()
    await p2.waitForTimeout(wantedShots.has(t.id) ? 520 : 230)
    const s = await getThemeState()
    assert(s.active === t.name, `点击第 ${i + 1} 张卡后激活项是「${s.active}」，预期「${t.name}」`)
    assert(s.bg.includes('gradient'), `${t.name} 页面底未应用`)
    const expectedBg = await p2.evaluate((raw) => { const d = document.createElement('div'); d.style.background = raw; return d.style.background }, t.pageBackground)
    assert(s.bg === expectedBg, `${t.name} 画板背景与主题令牌输出不一致`)
    const font = t.fontFamily || 'sans'
    if (font === 'sans') assert(s.fontAttr === null, `${t.name} 黑体主题不应强制覆盖字体，实际 ${s.fontAttr}`)
    else {
      assert(s.fontAttr === font, `${t.name} 字体属性应为 ${font}，实际 ${s.fontAttr}`)
      const probe = font === 'serif' ? 'Songti' : font === 'mono' ? 'Consolas' : font === 'rounded' ? 'YouYuan' : font === 'georgia' ? 'Georgia' : ''
      if (probe) assert(s.titleFont.includes(probe), `${t.name} 主题字体未真正作用: ${s.titleFont}`)
    }
    assert(s.titleColor === hexRgb(t.colors.ink), `${t.name} 主文字色不对: ${s.titleColor} ≠ ${hexRgb(t.colors.ink)}`)
    if (t.isDark) assert(s.statusColor === 'rgb(255, 255, 255)', `${t.name} 暗色主题状态栏应切为浅色图标，实际 ${s.statusColor}`)
    else assert(s.statusColor === 'rgb(22, 41, 35)', `${t.name} 浅色主题状态栏应为深色图标，实际 ${s.statusColor}`)
    const fx = t.effects?.['course-card']?.id
    if (fx) assert(s.cardCls.split(/\s+/).includes('fx-' + fx), `${t.name} 的课程卡应带 fx-${fx}，实际 ${s.cardCls}`)
    else assert(!/ fx-/.test(s.cardCls), `${t.name} 课程卡不应带主题视效: ${s.cardCls}`)
    if (wantedShots.has(t.id)) {
      // 等 3.2s 的切换提示自然消失，截图不叠 Toast；顺便等新主题的入场动画稳定
      await p2.waitForTimeout(3350)
      await p2.screenshot({ path: path.join(OUT, `theme-${String(i + 1).padStart(2, '0')}-${t.name}.png`) })
      await p2.waitForTimeout(120)
    }
    themeReport.push({ id: t.id, name: t.name, family: t.family, dark: t.isDark, font, effect: fx || '原始', ok: true })
  }
  // 回到 wanwei 应完全复原
  await p2.locator('.theme-card').nth(0).click()
  await p2.waitForTimeout(1000)
  const after = await normalizeSaved()
  const a = JSON.stringify(baseline.projects)
  const b = JSON.stringify(after.projects)
  if (a !== b) {
    // 找出第一处差异帮助定位
    let at = 0; while (at < a.length && a[at] === b[at]) at++
    throw new Error(`24 套主题往返后项目数据没有完全复原，首处差异 @${at}: ${a.slice(Math.max(0, at - 80), at + 120)} ≠ ${b.slice(Math.max(0, at - 80), at + 120)}`)
  }
  fs.writeFileSync(path.join(OUT, 'themes-matrix.json'), JSON.stringify({ total: THEMES.length, reversible: true, rows: themeReport }, null, 2))
  return { applied: themeReport.length, reversible: true, shots: wantedShots.size }
})

await step('主题字体随 HTML 导出：山茶杂志衬线体写入导出物并真实生效', async () => {
  const idx = THEMES.findIndex((t) => t.id === 'editorial')
  await p2.locator('.theme-card').nth(idx).click(); await p2.waitForTimeout(450)
  await p2.locator('.export-btn').click(); await p2.waitForTimeout(180)
  const [download] = await Promise.all([
    p2.waitForEvent('download', { timeout: 15000 }),
    p2.locator('.export-item', { hasText: '导出 HTML 原型' }).click(),
  ])
  const file = path.join(OUT, '主题字体导出验证.html')
  await download.saveAs(file)
  const html = fs.readFileSync(file, 'utf8')
  assert(html.includes('data-theme-font="serif"') && html.includes('--lc-theme-font'), '导出物没有写主题字体变量')
  const ep = await ctx2.newPage()
  await ep.goto(pathToFileURL(file).href, { waitUntil: 'load' }); await ep.waitForTimeout(600)
  const font = await ep.evaluate(() => getComputedStyle(document.querySelector('.export-page [data-el-id="home-title"] .lc-content > div')).fontFamily)
  assert(font.includes('Songti') || font.includes('Georgia'), '导出物衬线字体未生效: ' + font)
  await ep.close()
  return { attr: 'data-theme-font="serif"', computed: font.slice(0, 60) }
})

await ctx2.close(); await context.close(); await browser.close()
console.log('\nSUMMARY', JSON.stringify({ passed: results.filter((r) => r.ok).length, failed, runtimeErrors: errors.length }))
if (errors.length) console.log('RUNTIME_ERRORS', errors.join('\n'))
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ results, errors }, null, 2))
process.exit(failed || errors.length ? 1 : 0)
