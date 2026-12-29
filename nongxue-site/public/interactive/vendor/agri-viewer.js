/* 耕读农学 · 通用 3D 模型查看器（离线 file:// 可用）
 * 依赖：vendor/three.bundle.js（window.THREE，含 GLTFLoader / RoomEnvironment）
 * 页面通过 window.AGR_PAGE 提供配置，模型数据由 window.AGR_MODEL_XXX（base64 GLB）提供。 */
(function () {
  var T = window.THREE
  var cfg = window.AGR_PAGE
  if (!T || !cfg) return
  var VARIANTS = cfg.variants || []
  var ROT = cfg.rotY == null ? -Math.PI / 2 : cfg.rotY
  var NORM = cfg.normalize || 1.7
  var DEF_BASE_Y = cfg.baseY == null ? -0.3 : cfg.baseY
  var DEF_BASE_X = cfg.baseX == null ? -0.05 : cfg.baseX
  var state = {
    idx: 0, activePart: null, auto: true, ruler: false, dragging: false,
    curY: 0, tgtY: 0, curX: 0, tgtX: 0,
    baseY: DEF_BASE_Y,
    baseX: DEF_BASE_X,
    view: cfg.defaultView || 'obl'
  }

  var viewport = document.getElementById('viewport')
  var canvas = document.getElementById('cv')
  var dotsEl = document.getElementById('dots')
  var loadingEl = document.getElementById('loading')
  var tabsEl = document.getElementById('tabs')
  var partGrid = document.getElementById('partGrid')
  var spName = document.getElementById('spName')
  var spSub = document.getElementById('spSub')
  var spIntro = document.getElementById('spIntro')
  var dK = document.getElementById('dK')
  var dName = document.getElementById('dName')
  var dDesc = document.getElementById('dDesc')
  var btnAuto = document.getElementById('btnAuto')
  var btnRuler = document.getElementById('btnRuler')
  var viewBtns = document.getElementById('viewBtns')

  function report() {
    try { parent.postMessage({ type: 'agr-embed-height', height: document.body.scrollHeight + 4 }, '*') } catch (e) {}
  }
  // 面板文案/图例变化后（尤其移动端）高度会变，需重新上报，否则底部被 iframe 裁切
  function reportSoon() { setTimeout(report, 30) }

  // —— WebGL 初始化 ——
  var renderer, scene, camera, pivot, pmrem
  try {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.04
    renderer.outputColorSpace = T.SRGBColorSpace
    scene = new T.Scene()
    pmrem = new T.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new T.RoomEnvironment(), 0.04).texture
    var keyL = new T.DirectionalLight(0xffffff, 1.7); keyL.position.set(2.0, 3.4, 4.2); scene.add(keyL)
    var fill = new T.DirectionalLight(0xe4ecff, 0.85); fill.position.set(-3.2, 0.4, 2.6); scene.add(fill)
    var top = new T.DirectionalLight(0xffffff, 0.5); top.position.set(0, 4, -2.4); scene.add(top)
    camera = new T.PerspectiveCamera(cfg.fov || 30, 2, 0.01, 80)
    camera.position.set(0, cfg.camY == null ? 0.02 : cfg.camY, cfg.camDist || 3.05)
    camera.lookAt(0, cfg.lookY == null ? -0.02 : cfg.lookY, 0)
    pivot = new T.Group()
    scene.add(pivot)
    state.curY = state.tgtY = state.baseY
    state.curX = state.tgtX = state.baseX
  } catch (e) {
    loadingEl.textContent = '当前环境不支持 WebGL，无法显示 3D 模型'
    renderer = null
  }

  function resize() {
    if (!renderer) return
    var w = viewport.clientWidth, h = viewport.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // autoFit 页面随视口比例重新取景，避免旋转屏幕/缩放窗口后模型被裁切
    if (cfg.autoFit && pivot && pivot.children.length) {
      var fv = VARIANTS[state.idx]
      if (fv && !fv.camDist) {
        camera.position.z = fitDistance(fv, pivot.children[0])
        camera.updateMatrixWorld(true)
      }
    }
  }

  function fitDistance(v, inner) {
    var dist = v.camDist || cfg.camDist || 3.05
    if (cfg.autoFit && !v.camDist && inner && inner.userData && inner.userData.size) {
      var s = inner.userData.size
      var aspect = (viewport.clientWidth || 1) / (viewport.clientHeight || 1)
      var half = Math.tan((cfg.fov || 30) * Math.PI / 360)
      var spanW = Math.max(s.x, s.z) * 1.08
      var need = Math.max(s.y, spanW / aspect) * 1.16
      dist = need / (2 * half)
    }
    return dist
  }

  function decode(b64) {
    var bin = atob(b64)
    var buf = new Uint8Array(bin.length)
    for (var i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i)
    return buf.buffer
  }

  function makeLoader() {
    var loader = new T.GLTFLoader()
    if (T.MeshoptDecoder && loader.setMeshoptDecoder) loader.setMeshoptDecoder(T.MeshoptDecoder)
    return loader
  }

  var parsed = {}
  var scriptLoads = {}
  function modelScriptName(v) {
    if (v.script) return v.script
    return String(v.var || '').replace(/^AGR_MODEL_/, '').toLowerCase()
  }
  // 按需加载模型脚本：首屏只请求当前模型，其余在空闲时后台预取
  function ensureModelScript(v) {
    if (window[v.var]) return Promise.resolve()
    var name = modelScriptName(v)
    if (!name) return Promise.reject(new Error('模型未配置脚本'))
    if (scriptLoads[name]) return scriptLoads[name]
    scriptLoads[name] = new Promise(function (resolve, reject) {
      var s = document.createElement('script')
      s.src = './vendor/models/' + name + '.js?v=20261229'
      s.async = true
      s.onload = function () {
        if (window[v.var]) resolve()
        else { delete scriptLoads[name]; reject(new Error('模型数据缺失')) }
      }
      s.onerror = function () { delete scriptLoads[name]; reject(new Error('模型脚本加载失败，请检查网络')) }
      document.head.appendChild(s)
    })
    return scriptLoads[name]
  }

  var prefetchScheduled = false
  function prefetchOtherModels() {
    if (prefetchScheduled) return
    prefetchScheduled = true
    VARIANTS.forEach(function (v, i) {
      if (i !== state.idx) ensureModelScript(v).catch(function () {})
    })
  }

  function buildModel(i) {
    if (parsed[i]) return Promise.resolve(parsed[i])
    var v = VARIANTS[i]
    return ensureModelScript(v).then(function () {
      var b64 = window[v.var]
      if (!b64) throw new Error('模型数据未加载')
      var loader = makeLoader()
      return new Promise(function (resolve, reject) {
        loader.parse(decode(b64), '', function (gltf) {
          var model = gltf.scene
          model.traverse(function (o) {
            if (o.isMesh) {
              o.frustumCulled = false
              if (o.material) { o.material.envMapIntensity = 0.95; o.material.needsUpdate = true }
            }
          })
          var box = new T.Box3().setFromObject(model)
          var center = box.getCenter(new T.Vector3())
          model.position.sub(center)
          var inner = new T.Group()
          inner.add(model)
          inner.rotation.y = v.rotY == null ? ROT : v.rotY
          var box2 = new T.Box3().setFromObject(inner)
          var size2 = box2.getSize(new T.Vector3())
          var len = Math.max(size2.x, size2.y, size2.z)
          inner.scale.setScalar((v.normalize || NORM) / len)
          var box3 = new T.Box3().setFromObject(inner)
          var c3 = box3.getCenter(new T.Vector3())
          inner.position.sub(c3)
          // 局部包围盒（相对 pivot），用于按比例摆放标注
          inner.updateMatrixWorld(true)
          var localBox = new T.Box3().setFromObject(inner)
          inner.userData.box = localBox
          inner.userData.size = localBox.getSize(new T.Vector3())
          // 自动锚点：把 *_stageN 节点的顶部中心记为第 N 个锚点（作物生育时期模型用）
          if (v.autoStages) {
            var anchors = {}
            inner.traverse(function (o) {
              var m = /_stage(\d+)$/i.exec(o.name || '')
              if (m && o.isMesh) {
                var nb = new T.Box3().setFromObject(o)
                var nc = nb.getCenter(new T.Vector3())
                anchors[+m[1]] = new T.Vector3(nc.x, nb.max.y, nc.z)
              }
            })
            inner.userData.stageAnchors = anchors
          }
          parsed[i] = inner
          resolve(inner)
        }, reject)
      })
    })
  }

  var bounds = null
  function frac(x, y, z) {
    return new T.Vector3(
      bounds.min.x + x * (bounds.max.x - bounds.min.x),
      bounds.min.y + y * (bounds.max.y - bounds.min.y),
      bounds.min.z + (z == null ? 0.5 : z) * (bounds.max.z - bounds.min.z)
    )
  }

  // —— 标注圆点 ——
  function makeDots(variant) {
    dotsEl.innerHTML = ''
    ;(variant.parts || []).forEach(function (p, i) {
      var el = document.createElement('div')
      el.className = 'dot' + (state.activePart === p.id ? ' on' : '')
      el.dataset.id = p.id
      el.appendChild(document.createTextNode(String(i + 1)))
      var tag = document.createElement('span')
      tag.className = 'dot-tag'
      tag.textContent = p.label
      el.appendChild(tag)
      el.addEventListener('click', function (ev) { ev.stopPropagation(); selectPart(p.id) })
      dotsEl.appendChild(el)
      p._el = el
    })
  }

  function selectPart(id) {
    var variant = VARIANTS[state.idx]
    if (state.ruler) setRuler(false)
    state.activePart = (state.activePart === id) ? null : id
    var part = (variant.parts || []).filter(function (p) { return p.id === state.activePart })[0]
    ;(variant.parts || []).forEach(function (p) { if (p._el) p._el.classList.toggle('on', p.id === state.activePart) })
    Array.prototype.forEach.call(partGrid.children, function (b) { b.classList.toggle('on', b.dataset.id === state.activePart) })
    if (part) { dK.textContent = '当前部位'; dName.textContent = part.label; dDesc.textContent = part.desc }
    else { resetDetail() }
    reportSoon()
  }

  function resetDetail() {
    dK.textContent = '当前部位'
    dName.textContent = '—'
    dDesc.textContent = cfg.emptyHint || '点击上方词条或模型上的序号圆点，看各部位的位置与考点。'
  }

  function renderPanel() {
    var v = VARIANTS[state.idx]
    spName.textContent = v.name
    spSub.textContent = v.sub
    spIntro.textContent = v.intro
    partGrid.innerHTML = ''
    ;(v.parts || []).forEach(function (p, i) {
      var b = document.createElement('button')
      b.className = 'part' + (state.activePart === p.id ? ' on' : '')
      b.dataset.id = p.id
      b.title = p.label
      b.textContent = (i + 1) + ' ' + p.label
      b.addEventListener('click', function () { selectPart(p.id) })
      partGrid.appendChild(b)
    })
    resetDetail()
    if (btnRuler) btnRuler.style.display = v.ruler ? '' : 'none'
    reportSoon()
  }

  function renderTabs() {
    if (!tabsEl) return
    tabsEl.innerHTML = ''
    if (VARIANTS.length < 2) { tabsEl.style.display = 'none'; return }
    tabsEl.style.display = ''
    VARIANTS.forEach(function (v, i) {
      var b = document.createElement('button')
      b.className = 'tab' + (i === state.idx ? ' on' : '')
      b.textContent = v.tab || v.name
      b.addEventListener('click', function () { switchVariant(i) })
      tabsEl.appendChild(b)
    })
  }

  // —— 体尺测量示意线 ——
  var rulerGrp = null
  var tagEls = []
  function buildRuler(variant) {
    tagEls.forEach(function (el) { el.remove() })
    tagEls = []
    if (rulerGrp) { pivot.remove(rulerGrp); rulerGrp = null }
    var rc = variant.ruler
    if (!rc) return
    var grp = new T.Group()
    grp.visible = false
    function line(pts, color) {
      var geo = new T.BufferGeometry().setFromPoints(pts.map(function (p) { return frac(p[0], p[1], p[2]) }))
      return new T.Line(geo, new T.LineBasicMaterial({ color: color, transparent: true, opacity: 0.95, depthTest: false }))
    }
    // 体高（深蓝）
    var h = rc.height
    grp.add(line([[h.x, 0, h.z], [h.x, h.top, h.z]], 0x1f3159))
    grp.add(line([[h.x - 0.045, h.top, h.z], [h.x + 0.045, h.top, h.z]], 0x1f3159))
    grp.add(line([[h.x - 0.045, 0.002, h.z], [h.x + 0.045, 0.002, h.z]], 0x1f3159))
    // 体长（橙）
    var l = rc.length
    grp.add(line([[l.x1, l.y1, l.z], [l.x2, l.y2, l.z]], 0xc8751f))
    grp.add(line([[l.x1, l.y1, l.z], [l.x1, l.y1 + 0.11, l.z]], 0xc8751f))
    grp.add(line([[l.x2, l.y2, l.z], [l.x2, l.y2 + 0.11, l.z]], 0xc8751f))
    grp.add(line([[l.x1, l.y1 + 0.11, l.z], [l.x2, l.y2 + 0.11, l.z]], 0xc8751f))
    // 胸围（绿）：绕躯干一周的椭圆环（YZ 平面）
    var g = rc.girth
    var pts = []
    for (var k = 0; k <= 48; k++) {
      var a = k / 48 * Math.PI * 2
      pts.push(frac(g.x, g.cy + g.ry * Math.sin(a), 0.5 + g.rz * Math.cos(a)))
    }
    var curve = new T.CatmullRomCurve3(pts, true)
    var tube = new T.Mesh(new T.TubeGeometry(curve, 96, 0.011, 6, true), new T.MeshBasicMaterial({ color: 0x2f7d5b, depthTest: false, transparent: true }))
    grp.add(tube)
    pivot.add(grp)
    rulerGrp = grp
    // 文字标签
    ;(rc.tags || []).forEach(function (t) {
      var el = document.createElement('div')
      el.className = 'rtag ' + t.cls
      el.textContent = t.text
      el.style.display = 'none'
      viewport.appendChild(el)
      t._el = el
      t._pos = frac(t.x, t.y, t.z == null ? 0.5 : t.z)
      tagEls.push(el)
    })
  }

  function renderRulerLegend() {
    var v = VARIANTS[state.idx]
    dK.textContent = '体尺测量示意'
    dName.textContent = v.ruler.legendTitle || '体高 · 体长 · 胸围'
    dDesc.innerHTML = '<span class="legend">' + v.ruler.legend.map(function (x) {
      return '<span><i style="background:' + x.color + '"></i>' + x.text + '</span>'
    }).join('') + '</span>'
    reportSoon()
  }

  function setRuler(on) {
    var v = VARIANTS[state.idx]
    if (!v.ruler) return
    state.ruler = on
    if (btnRuler) btnRuler.classList.toggle('on', on)
    if (rulerGrp) rulerGrp.visible = on
    if (on) {
      state.activePart = null
      ;(v.parts || []).forEach(function (p) { if (p._el) p._el.classList.remove('on') })
      Array.prototype.forEach.call(partGrid.children, function (b) { b.classList.remove('on') })
      renderRulerLegend()
    } else {
      resetDetail()
    }
  }

  // 调试：地址加 #grid 时在模型正面叠加 0.1 分数网格，便于标定标注点；加 #pick 时只静止并隐藏圆点，便于截图取点
  function buildDebugGrid() {
    if ((location.hash !== '#grid' && location.hash !== '#pick') || !bounds) return
    // 标定模式：停用缓转，固定到初始视角，隐藏圆点避免遮挡网格
    state.auto = false
    if (btnAuto) btnAuto.classList.remove('on')
    if (dotsEl) dotsEl.style.display = 'none'
    state.curY = state.tgtY = state.baseY
    state.curX = state.tgtX = state.baseX
    pivot.rotation.y = state.curY; pivot.rotation.x = state.curX
    if (location.hash === '#pick') {
      // 只提供 __pickAt，不画网格；标定辅助：window.__pickAt(clientX, clientY) 返回包围盒分数（fx, fy, fz）
      window.__pickAt = makePickAt()
      return
    }
    var grp = new T.Group()
    function ln(a, b, color) {
      var g = new T.BufferGeometry().setFromPoints([frac(a[0], a[1], 0.5), frac(b[0], b[1], 0.5)])
      return new T.Line(g, new T.LineBasicMaterial({ color: color, depthTest: false, transparent: true }))
    }
    for (var i = 0; i <= 10; i++) {
      var t = i / 10
      var c = (i === 0 || i === 10) ? 0x1155dd : (i === 5 ? 0xdd3311 : 0xcc4444)
      grp.add(ln([t, 0], [t, 1], c))
      grp.add(ln([0, t], [1, t], c))
    }
    pivot.add(grp)
    window.__pickAt = makePickAt(grp)
  }

  // 标定辅助：window.__pickAt(clientX, clientY) 返回点击处的包围盒分数（fx, fy, fz）
  function makePickAt(ignore) {
    return function (cx, cy) {
      var r = viewport.getBoundingClientRect()
      var ndc = new T.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1)
      var rc = new T.Raycaster()
      rc.setFromCamera(ndc, camera)
      var targets = pivot.children.filter(function (c) { return c !== ignore && c !== rulerGrp })
      var hits = rc.intersectObjects(targets, true)
      if (!hits.length) return null
      var p = pivot.worldToLocal(hits[0].point.clone())
      var b = bounds
      return {
        fx: +((p.x - b.min.x) / (b.max.x - b.min.x)).toFixed(3),
        fy: +((p.y - b.min.y) / (b.max.y - b.min.y)).toFixed(3),
        fz: +((p.z - b.min.z) / (b.max.z - b.min.z)).toFixed(3),
        _n: hits.length, _t: hits[0].object.type, _nm: hits[0].object.name || '', _d: +hits[0].distance.toFixed(2)
      }
    }
  }

  // —— 切换模型 ——
  var switching = 0
  function switchVariant(i) {
    if (i === state.idx && pivot.children.length) return
    state.idx = i
    state.activePart = null
    state.ruler = false
    // 单个模型可覆盖初始俯仰/偏转角（同一页里平面叶片与竖立植株需要的取景不同）
    var v0 = VARIANTS[i]
    state.baseY = v0.baseY == null ? DEF_BASE_Y : v0.baseY
    state.baseX = v0.baseX == null ? DEF_BASE_X : v0.baseX
    // 切模型即回到该模型的初始视角（否则停过「俯视」或拖动后切 tab 会沿用旧角度、视角按钮高亮也对不上）
    state.tgtY = state.baseY
    state.tgtX = state.baseX
    state.auto = true
    if (btnAuto) btnAuto.classList.add('on')
    state.view = cfg.defaultView || ''
    if (viewBtns) Array.prototype.forEach.call(viewBtns.children, function (b) { b.classList.toggle('on', b.dataset.view === state.view) })
    if (btnRuler) btnRuler.classList.remove('on')
    renderTabs()
    renderPanel()
    var token = ++switching
    loadingEl.style.display = 'flex'
    loadingEl.textContent = '3D 模型加载中…'
    buildModel(i).then(function (inner) {
      if (token !== switching) return
      while (pivot.children.length) pivot.remove(pivot.children[0])
      pivot.add(inner)
      bounds = inner.userData.box
      var v = VARIANTS[i]
      if (v.autoStages) {
        var anchors = inner.userData.stageAnchors || {}
        ;(v.parts || []).forEach(function (p, k) {
          var a = anchors[k + 1]
          p._pos = a ? a.clone() : frac(p.fx == null ? 0.5 : p.fx, p.fy == null ? 0.95 : p.fy, p.fz == null ? 0.5 : p.fz)
        })
      } else {
        ;(v.parts || []).forEach(function (p) {
          p._pos = frac(p.fx == null ? 0.5 : p.fx, p.fy == null ? 0.5 : p.fy, p.fz == null ? 0.5 : p.fz)
        })
      }
      makeDots(v)
      buildRuler(v)
      buildDebugGrid()
      camera.position.z = fitDistance(v, inner)
      camera.updateMatrixWorld(true)
      loadingEl.style.display = 'none'
      report()
      // 首屏模型出来后再在后台预取其余模型，切换标签时免等待
      if (!prefetchScheduled) setTimeout(prefetchOtherModels, 600)
    }).catch(function (err) {
      if (token !== switching) return
      // 失败时清掉旧模型/旧圆点，避免新标题配旧模型的错位状态
      while (pivot.children.length) pivot.remove(pivot.children[0])
      bounds = null
      tagEls.forEach(function (el) { el.remove() })
      tagEls = []
      rulerGrp = null
      if (dotsEl) dotsEl.innerHTML = ''
      loadingEl.style.display = 'flex'
      loadingEl.textContent = '模型加载失败：' + (err && err.message ? err.message : '未知错误')
    })
  }

  // —— 视角按钮 ——
  var views = cfg.views || []
  function applyView(v) {
    state.view = v.id
    state.baseY = v.y || 0
    state.baseX = v.x || 0
    // 立即把目标角设到所选视角：否则「俯视/背视」（auto:false）与拖动后点视角按钮都不会转动
    state.tgtY = state.baseY
    state.tgtX = state.baseX
    if (v.auto === false) { state.auto = false; btnAuto.classList.remove('on') }
    else if (v.auto === true) { state.auto = true; btnAuto.classList.add('on') }
    if (viewBtns) Array.prototype.forEach.call(viewBtns.children, function (b) { b.classList.toggle('on', b.dataset.view === v.id) })
  }
  if (viewBtns) {
    views.forEach(function (v) {
      var b = document.createElement('button')
      b.dataset.view = v.id
      b.textContent = v.label
      if (v.id === state.view) b.classList.add('on')
      b.addEventListener('click', function () { applyView(v) })
      viewBtns.appendChild(b)
    })
  }

  // —— 拖动旋转 ——
  var start = null
  var yawClamp = cfg.yawClamp == null ? 1.35 : cfg.yawClamp
  var pitchClamp = cfg.pitchClamp == null ? 0.9 : cfg.pitchClamp
  viewport.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.viewbar') || e.target.closest('.dot')) return
    state.dragging = true
    start = { x: e.clientX, y: e.clientY, yaw: state.tgtY, pitch: state.tgtX }
    try { viewport.setPointerCapture(e.pointerId) } catch (err) {}
  })
  viewport.addEventListener('pointermove', function (e) {
    if (!state.dragging || !start) return
    var dx = e.clientX - start.x, dy = e.clientY - start.y
    state.tgtY = Math.max(-yawClamp, Math.min(yawClamp, start.yaw + dx * 0.011))
    state.tgtX = Math.max(-pitchClamp, Math.min(pitchClamp, start.pitch + dy * 0.009))
    state.auto = false
    btnAuto.classList.remove('on')
  })
  function endDrag() { state.dragging = false; start = null }
  viewport.addEventListener('pointerup', endDrag)
  viewport.addEventListener('pointercancel', endDrag)
  viewport.addEventListener('dblclick', function (e) {
    if (e.target.closest('.viewbar') || e.target.closest('.dot')) return
    state.tgtY = state.baseY; state.tgtX = state.baseX
  })
  btnAuto.addEventListener('click', function () {
    state.auto = !state.auto
    btnAuto.classList.toggle('on', state.auto)
    if (state.auto) { state.tgtY = state.baseY; state.tgtX = state.baseX }
  })
  if (btnRuler) btnRuler.addEventListener('click', function () { setRuler(!state.ruler) })

  window.addEventListener('resize', function () { resize(); report() })
  window.addEventListener('message', function (e) { if (e.data && e.data.type === 'agr-embed-init') report() })
  window.addEventListener('beforeunload', function () { try { renderer && renderer.dispose() } catch (e) {} })
  if (canvas) {
    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault()
      loadingEl.style.display = 'flex'
      loadingEl.textContent = '3D 渲染上下文已丢失，请刷新页面重试'
    }, false)
  }

  // —— 渲染循环 ——
  var swayAmp = cfg.sway == null ? 0.34 : cfg.sway
  var swaySpeed = cfg.swaySpeed || 0.75
  var lastT = 0
  function tick(ts) {
    if (!renderer) return
    requestAnimationFrame(tick)
    if (document.hidden) return
    var nowMs = ts || performance.now()
    var now = nowMs / 1000
    // 缓动按时间而不是按帧：低帧率设备（大模型/软渲染）上视角切换不会变慢
    var dt = lastT ? Math.min(0.1, (nowMs - lastT) / 1000) : 0.016
    lastT = nowMs
    if (state.auto && !state.dragging) {
      state.tgtY = state.baseY + Math.sin(now * swaySpeed) * swayAmp
      state.tgtX = state.baseX
    }
    var k = 1 - Math.pow(1 - 0.12, dt * 60)
    state.curY += (state.tgtY - state.curY) * k
    state.curX += (state.tgtX - state.curX) * k
    pivot.rotation.y = state.curY
    pivot.rotation.x = state.curX
    pivot.updateMatrixWorld(true)
    renderer.render(scene, camera)

    var v = VARIANTS[state.idx]
    var w = viewport.clientWidth, h = viewport.clientHeight
    ;(v.parts || []).forEach(function (p) {
      if (!p._el || !p._pos) return
      var q = p._pos.clone().applyMatrix4(pivot.matrixWorld).project(camera)
      var vis = q.z < 1 && q.z > -1
      p._el.style.display = vis ? '' : 'none'
      if (vis) {
        var x = (q.x * 0.5 + 0.5) * w, y = (-q.y * 0.5 + 0.5) * h
        p._el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' + (p.id === state.activePart ? ' scale(1.22)' : '')
      }
    })
    if (state.ruler && v.ruler && v.ruler.tags) {
      v.ruler.tags.forEach(function (t) {
        if (!t._el || !t._pos) return
        var q = t._pos.clone().applyMatrix4(pivot.matrixWorld).project(camera)
        var vis = q.z < 1 && q.z > -1
        t._el.style.display = vis ? '' : 'none'
        if (vis) {
          var x = (q.x * 0.5 + 0.5) * w, y = (-q.y * 0.5 + 0.5) * h
          t._el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)'
        }
      })
    }
  }

  // 启动
  renderTabs()
  resize()
  if (renderer) {
    tick()
    switchVariant(0)
  }
  setTimeout(report, 60)
  report()
})()