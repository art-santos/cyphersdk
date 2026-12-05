/**
 * Standalone HTML5 Seal Visualizer Generator.
 * Incorporates Three.js WebGL, OrbitControls, 2D Canvas fallback,
 * Temple Mode, Beatific Vision, and Invariant Metrics.
 */

import {
  VISUALIZER_HTML_TITLE,
  THREE_JS_CDN_URL,
  ORBIT_CONTROLS_CDN_URL,
  type VisualizerHtmlOptions,
} from "./generate-seal-visualizer-html.types.ts";

/**
 * Generates a complete standalone HTML5 WebGL / 2D Canvas interactive visualizer.
 */
export function generateSealVisualizerHtml(options?: VisualizerHtmlOptions): string {
  const title = options?.title ?? VISUALIZER_HTML_TITLE;
  const threeCdnUrl = options?.threeCdnUrl ?? THREE_JS_CDN_URL;
  const orbitControlsCdnUrl = options?.orbitControlsCdnUrl ?? ORBIT_CONTROLS_CDN_URL;
  const defaultView = options?.defaultView ?? "cube";
  const embedData = options?.embedData ?? false;

  const embeddedDataScript = embedData
    ? `  <script id="seal-embedded-data" type="application/json">
  {
    "line1Total": 5057,
    "line2Total": 3916,
    "dualSealCombinedInvariant": 8973
  }
  </script>\n`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      user-select: none;
    }
    body {
      background-color: #090D16;
      color: #F8FAFC;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      overflow: hidden;
      width: 100vw;
      height: 100vh;
    }
    #viewport {
      position: absolute;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 1;
    }
    #canvas-fallback {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
    }
    header {
      position: absolute;
      top: 20px;
      left: 24px;
      z-index: 10;
      pointer-events: none;
    }
    header h1 {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: 0.5px;
      color: #F8FAFC;
      text-shadow: 0 2px 10px rgba(0,0,0,0.8);
    }
    header p {
      font-size: 13px;
      color: #94A3B8;
      margin-top: 4px;
      text-shadow: 0 1px 4px rgba(0,0,0,0.8);
    }
    .controls-panel {
      position: absolute;
      top: 20px;
      right: 24px;
      z-index: 10;
      display: flex;
      gap: 10px;
      background: rgba(15, 23, 42, 0.85);
      padding: 6px;
      border-radius: 12px;
      border: 1px solid rgba(51, 65, 85, 0.6);
      backdrop-filter: blur(12px);
    }
    .mode-btn {
      background: transparent;
      border: none;
      color: #94A3B8;
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .mode-btn:hover {
      color: #F8FAFC;
      background: rgba(51, 65, 85, 0.4);
    }
    .mode-btn.active {
      background: #2563EB;
      color: #FFFFFF;
      box-shadow: 0 2px 8px rgba(37, 99, 235, 0.4);
    }
    .info-card {
      position: absolute;
      bottom: 24px;
      left: 24px;
      z-index: 10;
      background: rgba(15, 23, 42, 0.9);
      padding: 16px 20px;
      border-radius: 12px;
      border: 1px solid rgba(51, 65, 85, 0.7);
      backdrop-filter: blur(12px);
      max-width: 440px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5);
    }
    .info-card h3 {
      font-size: 14px;
      font-weight: 700;
      color: #38BDF8;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 6px;
    }
    .info-card p {
      font-size: 12.5px;
      line-height: 1.5;
      color: #CBD5E1;
    }
    .metrics-bar {
      margin-top: 10px;
      display: flex;
      gap: 12px;
      font-size: 12px;
      font-family: monospace;
      color: #10B981;
      font-weight: 700;
    }
    .beatific-vision-tooltip {
      position: absolute;
      bottom: 24px;
      right: 24px;
      z-index: 10;
      background: rgba(15, 23, 42, 0.9);
      padding: 16px 20px;
      border-radius: 12px;
      border: 1px solid rgba(51, 65, 85, 0.7);
      backdrop-filter: blur(12px);
      max-width: 400px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5);
    }
    .beatific-vision-tooltip h4 {
      font-size: 13px;
      font-weight: 700;
      color: #F59E0B;
      margin-bottom: 4px;
    }
    .beatific-vision-tooltip p {
      font-size: 12px;
      line-height: 1.45;
      color: #CBD5E1;
    }
    .hebrew-tag {
      font-family: 'SBL Hebrew', 'David', serif;
      color: #FFD700;
      font-size: 14px;
    }
    .tesseract-controls {
      position: absolute;
      top: 75px;
      right: 24px;
      z-index: 10;
      display: flex;
      flex-direction: column;
      gap: 8px;
      background: rgba(15, 23, 42, 0.9);
      padding: 12px 16px;
      border-radius: 12px;
      border: 1px solid rgba(51, 65, 85, 0.7);
      backdrop-filter: blur(12px);
      min-width: 250px;
    }
    .control-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 11.5px;
      color: #94A3B8;
      font-weight: 600;
    }
    .control-row input[type="range"] {
      width: 140px;
      accent-color: #38BDF8;
    }
    .control-row.toggles {
      margin-top: 6px;
      display: flex;
      gap: 8px;
    }
    .sub-btn {
      flex: 1;
      background: rgba(51, 65, 85, 0.5);
      border: 1px solid rgba(71, 85, 105, 0.6);
      color: #CBD5E1;
      padding: 5px 8px;
      font-size: 11px;
      font-weight: 600;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .sub-btn.active {
      background: #0284C7;
      color: #FFFFFF;
      border-color: #38BDF8;
    }
  </style>
  <script src="${threeCdnUrl}"></script>
  <script src="${orbitControlsCdnUrl}"></script>
${embeddedDataScript}</head>
<body>
  <div id="viewport"></div>

  <header>
    <h1>${title}</h1>
    <p>Sinaiticus Colophon & Revelation 22:21 Dual-Geometric Invariants</p>
  </header>

  <nav class="controls-panel">
    <button id="view-cube" class="mode-btn ${defaultView === "cube" ? "active" : ""}" onclick="switchView('cube')">3D Cube (Grace)</button>
    <button id="view-keystone" class="mode-btn ${defaultView === "keystone" ? "active" : ""}" onclick="switchView('keystone')">2D Keystone (Tav)</button>
    <button id="view-temple" class="mode-btn ${defaultView === "temple" ? "active" : ""}" onclick="switchView('temple')">Temple Architecture</button>
    <button id="view-tesseract" class="mode-btn ${defaultView === "tesseract" ? "active" : ""}" onclick="switchView('tesseract')">4D Tesseract (Hypercube)</button>
  </nav>

  <aside id="tesseract-controls" class="tesseract-controls" style="display: none;">
    <div class="control-row"><label>XW Plane</label><input type="range" id="rot-xw" min="0" max="6.283" step="0.01" value="0"></div>
    <div class="control-row"><label>YW Plane</label><input type="range" id="rot-yw" min="0" max="6.283" step="0.01" value="0"></div>
    <div class="control-row"><label>ZW Plane</label><input type="range" id="rot-zw" min="0" max="6.283" step="0.01" value="0"></div>
    <div class="control-row"><label>Camera d</label><input type="range" id="cam-dist" min="2.2" max="6.0" step="0.05" value="3.5"></div>
    <div class="control-row toggles">
      <button id="btn-hyperspin" class="sub-btn active" onclick="toggleHyperSpin()">Hyper-Spin: ON</button>
      <button id="btn-ribbon" class="sub-btn active" onclick="toggleRibbon()">Ribbon (3916): ON</button>
    </div>
  </aside>

  <aside class="info-card" id="status-card">
    <h3 id="card-title">Dual-Seal Interlock Coupling</h3>
    <p id="card-desc">
      Couples Revelation 22:21 Line 1 (3D Cube of Grace, 27 letters) with Line 2 (4x4 Keystone Matrix, 16 letters).
      Conserves the invariant energy total across both geometries.
    </p>
    <div class="metrics-bar">
      <span>Line 1: 5057</span> |
      <span>Line 2: 3916</span> |
      <span style="color: #F59E0B;">Dual-Seal: 8973</span>
    </div>
  </aside>

  <aside class="beatific-vision-tooltip">
    <h4>The Beatific Vision (Revelation 22:4)</h4>
    <p>
      "They shall see His face [<span class="hebrew-tag">אַפָּא</span>] and His name shall be on their foreheads."
      The Inner Sanctuary phrase <span class="hebrew-tag">אַפָּא אֱמֶת וְאָמֵן</span> has gematria 620 (<span class="hebrew-tag">כתר</span> - Keter),
      consecrating the 12 Outer Wall cells (3174) and 4 Inner Sanctuary cells (742) to the total invariant 3916.
    </p>
  </aside>

  <script>
    var currentView = "${defaultView}";
    var tAngles = { xw: 0, yw: 0, zw: 0 };
    var tCameraDist = 3.5;
    var hyperSpin = true;
    var showRibbon = true;

    function rotate4DJs(v, plane, theta) {
      var x = v[0], y = v[1], z = v[2], w = v[3];
      var c = Math.cos(theta), s = Math.sin(theta);
      if (plane === 'XY') return [x*c - y*s, x*s + y*c, z, w];
      if (plane === 'XZ') return [x*c - z*s, y, x*s + z*c, w];
      if (plane === 'YZ') return [x, y*c - z*s, y*s + z*c, w];
      if (plane === 'XW') return [x*c - w*s, y, z, x*s + w*c];
      if (plane === 'YW') return [x, y*c - w*s, z, y*s + w*c];
      if (plane === 'ZW') return [x, y, z*c - w*s, z*s + w*c];
      return v;
    }

    function project4DJs(v, d) {
      var clampedD = Math.max(d, 2.001);
      var denom = Math.max(clampedD - v[3], 0.001);
      return [v[0] / denom, v[1] / denom, v[2] / denom];
    }

    function toggleHyperSpin() {
      hyperSpin = !hyperSpin;
      var btn = document.getElementById('btn-hyperspin');
      if (btn) {
        btn.classList.toggle('active', hyperSpin);
        btn.innerText = "Hyper-Spin: " + (hyperSpin ? "ON" : "OFF");
      }
    }

    function toggleRibbon() {
      showRibbon = !showRibbon;
      var btn = document.getElementById('btn-ribbon');
      if (btn) {
        btn.classList.toggle('active', showRibbon);
        btn.innerText = "Ribbon (3916): " + (showRibbon ? "ON" : "OFF");
      }
      if (window.ribbonMesh) window.ribbonMesh.visible = showRibbon;
      if (window.renderScene) window.renderScene(currentView);
    }

    function switchView(view) {
      currentView = view;
      document.querySelectorAll('.mode-btn').forEach(function(b) { b.classList.remove('active'); });
      var activeBtn = document.getElementById('view-' + view);
      if (activeBtn) activeBtn.classList.add('active');

      var title = document.getElementById('card-title');
      var desc = document.getElementById('card-desc');
      var tessPanel = document.getElementById('tesseract-controls');

      if (view === 'cube') {
        if (tessPanel) tessPanel.style.display = 'none';
        title.innerText = "Line 1: 3D Cube of Grace (27 Nodes)";
        desc.innerText = "3x3x3 cubic matrix of Greek uncial letters. Central centroid (1,1,1) holds letter 'Ο' (70), radiating 4 space diagonals: 478, 371, 970, 540. Grand total sum: 5057.";
      } else if (view === 'keystone') {
        if (tessPanel) tessPanel.style.display = 'none';
        title.innerText = "Line 2: 4x4 Keystone Matrix (16 Cells)";
        desc.innerText = "4x4 Hebrew matrix derived from Sinaiticus Line 2. Anchored by Keystone Tav (0, 2) [400] with the Paleo-Hebrew cross mark (+). Grand total sum: 3916.";
      } else if (view === 'temple') {
        if (tessPanel) tessPanel.style.display = 'none';
        title.innerText = "Temple Architecture Mode";
        desc.innerText = "Decomposes the 4x4 seal into 12 Outer Wall cells in Amber #D97706 (Consecrated sum: 3174) and 4 Inner Sanctuary cells in Radiant Blue #2563EB (Holy of Holies, Consecrated sum: 742). Conserved total: 3916.";
      } else if (view === 'tesseract') {
        if (tessPanel) tessPanel.style.display = 'flex';
        title.innerText = "4D Tesseract Hypercube (16 Vertices, 32 Edges)";
        desc.innerText = "4D hypercube projected via stereographic perspective. Anchored by Keystone Tav (0,0,1,0) [400] with 4 adjacent neighbors totaling 1331 = 11³. Integrates 4D Gray code Hamiltonian ribbon (3916) and dual coupling invariant (3916 + 2801 = 6717).";
      }

      if (window.renderScene) {
        window.renderScene(view);
      }
    }

    // WebGL detection & 2D Canvas fallback mechanism
    function hasWebGL() {
      try {
        var canvas = document.createElement('canvas');
        return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
      } catch (e) {
        return false;
      }
    }

    if (!hasWebGL() || typeof THREE === 'undefined') {
      init2DCanvasFallback();
    } else {
      try {
        initThreeJsApp();
      } catch (e) {
        console.warn("Three.js initialization failed, falling back to 2D canvas:", e);
        init2DCanvasFallback();
      }
    }

    // 2D Canvas Fallback for WebGL-disabled or headless environments
    function init2DCanvasFallback() {
      var container = document.getElementById('viewport');
      container.innerHTML = '';
      var canvas = document.createElement('canvas');
      canvas.id = 'canvas-fallback';
      container.appendChild(canvas);

      function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        draw2D(currentView);
      }

      function draw2D(view) {
        var ctx = canvas.getContext('2d');
        if (!ctx) return;
        var w = canvas.width;
        var h = canvas.height;
        ctx.fillStyle = "#090D16";
        ctx.fillRect(0, 0, w, h);

        var cx = w / 2;
        var cy = h / 2;

        if (view === 'cube') {
          // Draw 2D Isometric projection of 3x3x3 Cube
          ctx.strokeStyle = "#334155";
          ctx.lineWidth = 1.5;
          var scale = 75;
          for (var z = 0; z < 3; z++) {
            for (var y = 0; y < 3; y++) {
              for (var x = 0; x < 3; x++) {
                var dx = x - 1;
                var dy = y - 1;
                var dz = z - 1;
                var px = cx + (dx - dz) * Math.cos(Math.PI / 6) * scale;
                var py = cy + ((dx + dz) * Math.sin(Math.PI / 6) - dy) * scale;

                var isCentroid = (x === 1 && y === 1 && z === 1);
                ctx.beginPath();
                ctx.arc(px, py, isCentroid ? 16 : 9, 0, Math.PI * 2);
                ctx.fillStyle = isCentroid ? "#FFD700" : "#1E293B";
                ctx.fill();
                ctx.strokeStyle = isCentroid ? "#F59E0B" : "#475569";
                ctx.stroke();

                if (isCentroid) {
                  ctx.fillStyle = "#1E1B4B";
                  ctx.font = "bold 13px sans-serif";
                  ctx.textAlign = "center";
                  ctx.textBaseline = "middle";
                  ctx.fillText("Ο", px, py);
                }
              }
            }
          }
        } else if (view === 'tesseract') {
          // Draw 2D projection of 4D Tesseract (Hypercube 2^4 = 16)
          var tessChars = ["ף", "ז", "ת", "נ", "ף", "מ", "א", "ז", "מ", "א", "פ", "ם", "מ", "ר", "נ", "ף"];
          var rawVerts = [];
          for (var ti = 0; ti < 16; ti++) {
            var tb3 = (ti >> 3) & 1, tb2 = (ti >> 2) & 1, tb1 = (ti >> 1) & 1, tb0 = ti & 1;
            rawVerts.push([2 * tb3 - 1, 2 * tb2 - 1, 2 * tb1 - 1, 2 * tb0 - 1]);
          }

          var projected = rawVerts.map(function(v, idx) {
            var r = rotate4DJs(v, 'XW', tAngles.xw);
            r = rotate4DJs(r, 'YW', tAngles.yw);
            r = rotate4DJs(r, 'ZW', tAngles.zw);
            var p3 = project4DJs(r, tCameraDist);
            return {
              x: cx + p3[0] * 70,
              y: cy - p3[1] * 70,
              z: p3[2],
              w: r[3],
              idx: idx
            };
          });

          // Draw 32 Edges
          var edgeColors = ["#38BDF8", "#10B981", "#F59E0B", "#EF4444"];
          ctx.lineWidth = 1.2;
          for (var eu = 0; eu < 16; eu++) {
            for (var ev = eu + 1; ev < 16; ev++) {
              var ediff = eu ^ ev;
              if ((ediff & (ediff - 1)) === 0) {
                var pA = projected[eu];
                var pB = projected[ev];
                var bitK = Math.round(Math.log2(ediff));
                ctx.strokeStyle = edgeColors[bitK] || "#475569";
                ctx.beginPath();
                ctx.moveTo(pA.x, pA.y);
                ctx.lineTo(pB.x, pB.y);
                ctx.stroke();
              }
            }
          }

          // Draw Gray Code Ribbon (3916)
          if (showRibbon) {
            var ribbonPath = [2, 6, 7, 5, 4, 12, 13, 15, 14, 10, 11, 9, 8, 0, 1, 3, 2];
            ctx.strokeStyle = "#FFD700";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            for (var rk = 0; rk < ribbonPath.length; rk++) {
              var rNode = projected[ribbonPath[rk]];
              if (rk === 0) ctx.moveTo(rNode.x, rNode.y);
              else ctx.lineTo(rNode.x, rNode.y);
            }
            ctx.stroke();
          }

          // Draw 16 Vertices
          for (var tvi = 0; tvi < 16; tvi++) {
            var tvp = projected[tvi];
            var isKey = (tvi === 2);
            var isSanct = (tvi === 5 || tvi === 6 || tvi === 9 || tvi === 10);

            ctx.beginPath();
            ctx.arc(tvp.x, tvp.y, isKey ? 16 : (isSanct ? 13 : 11), 0, Math.PI * 2);
            ctx.fillStyle = isKey ? "#7C3AED" : (isSanct ? "#2563EB" : "#1E293B");
            ctx.fill();
            ctx.strokeStyle = isKey ? "#FFD700" : (isSanct ? "#38BDF8" : "#D97706");
            ctx.lineWidth = isKey ? 2.5 : 1.5;
            ctx.stroke();

            ctx.fillStyle = "#FFFFFF";
            ctx.font = "bold 11px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(tessChars[tvi], tvp.x, tvp.y);
          }
        } else {
          // Draw 4x4 Grid (Keystone or Temple Mode)
          var cSize = 65;
          var gap = 10;
          var totalW = 4 * cSize + 3 * gap;
          var startX = cx - totalW / 2;
          var startY = cy - totalW / 2;

          var chars = [
            ["ף", "ז", "ת", "נ"],
            ["ף", "מ", "א", "ז"],
            ["מ", "א", "פ", "ם"],
            ["מ", "ר", "נ", "ף"]
          ];

          for (var r = 0; r < 4; r++) {
            for (var c = 0; c < 4; c++) {
              var xPos = startX + c * (cSize + gap);
              var yPos = startY + r * (cSize + gap);
              var isKeystone = (r === 0 && c === 2);
              var isOuter = (r === 0 || r === 3 || c === 0 || c === 3);

              ctx.beginPath();
              ctx.roundRect(xPos, yPos, cSize, cSize, 8);

              if (view === 'temple') {
                ctx.fillStyle = isOuter ? "rgba(217, 119, 6, 0.2)" : "rgba(37, 99, 235, 0.25)";
                ctx.strokeStyle = isOuter ? "#D97706" : "#2563EB";
                ctx.lineWidth = 2.5;
              } else if (isKeystone) {
                ctx.fillStyle = "rgba(124, 58, 237, 0.35)";
                ctx.strokeStyle = "#F59E0B";
                ctx.lineWidth = 3;
              } else {
                ctx.fillStyle = "#131C31";
                ctx.strokeStyle = "#334155";
                ctx.lineWidth = 1.5;
              }

              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = isKeystone ? "#FFD700" : (view === 'temple' ? (isOuter ? "#FDE68A" : "#93C5FD") : "#F8FAFC");
              ctx.font = "bold 22px 'SBL Hebrew', serif";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText(chars[r][c], xPos + cSize / 2, yPos + cSize / 2);
            }
          }
        }
      }

      window.addEventListener('resize', resize);
      resize();
      window.renderScene = function(view) { draw2D(view); };
    }

    // Full Three.js WebGL Application
    function initThreeJsApp() {
      var container = document.getElementById('viewport');
      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0x090D16);

      var camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.set(0, 0, 18);

      var renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(window.devicePixelRatio);
      container.appendChild(renderer.domElement);

      var controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.05;

      var ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
      scene.add(ambientLight);

      var pointLight = new THREE.PointLight(0xFFD700, 2, 50);
      pointLight.position.set(0, 0, 0);
      scene.add(pointLight);

      var groupCube = new THREE.Group();
      var groupMatrix = new THREE.Group();
      var groupTesseract = new THREE.Group();
      scene.add(groupCube);
      scene.add(groupMatrix);
      scene.add(groupTesseract);

      // Build 3D Cube Nodes
      var sphereGeo = new THREE.SphereGeometry(0.4, 24, 24);
      var centroidGeo = new THREE.SphereGeometry(0.7, 32, 32);
      var goldMat = new THREE.MeshStandardMaterial({ color: 0xFFD700, roughness: 0.2, metalness: 0.8 });
      var nodeMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.2 });

      var spacing = 2.4;
      for (var z = 0; z < 3; z++) {
        for (var y = 0; y < 3; y++) {
          for (var x = 0; x < 3; x++) {
            var isCentroid = (x === 1 && y === 1 && z === 1);
            var mesh = new THREE.Mesh(isCentroid ? centroidGeo : sphereGeo, isCentroid ? goldMat : nodeMat);
            mesh.position.set((x - 1) * spacing, (y - 1) * spacing, (z - 1) * spacing);
            groupCube.add(mesh);
          }
        }
      }

      // Build 2D Keystone / Temple Matrix Cards
      var cardGeo = new THREE.BoxGeometry(1.6, 1.6, 0.1);
      var outerMat = new THREE.MeshStandardMaterial({ color: 0xD97706, roughness: 0.3 });
      var innerMat = new THREE.MeshStandardMaterial({ color: 0x2563EB, roughness: 0.3 });
      var keystoneMat = new THREE.MeshStandardMaterial({ color: 0x7C3AED, roughness: 0.2, metalness: 0.5 });
      var baseMat = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: 0.6 });

      var matrixSpacing = 2.1;
      var cards = [];

      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          var isK = (r === 0 && c === 2);
          var isO = (r === 0 || r === 3 || c === 0 || c === 3);
          var cardMesh = new THREE.Mesh(cardGeo, isK ? keystoneMat : baseMat);
          cardMesh.position.set((c - 1.5) * matrixSpacing, (1.5 - r) * matrixSpacing, 0);
          cardMesh.userData = { isKeystone: isK, isOuter: isO };
          groupMatrix.add(cardMesh);
          cards.push(cardMesh);
        }
      }

      // Build 4D Tesseract (16 Vertices, 32 Edges, Gray Code Ribbon)
      var tessVertData = [
        { char: "ף", val: 800, b: [0,0,0,0], isK: false, isInner: false },
        { char: "ז", val: 7,   b: [0,0,0,1], isK: false, isInner: false },
        { char: "ת", val: 400, b: [0,0,1,0], isK: true,  isInner: false },
        { char: "נ", val: 50,  b: [0,0,1,1], isK: false, isInner: false },
        { char: "ף", val: 800, b: [0,1,0,0], isK: false, isInner: false },
        { char: "מ", val: 40,  b: [0,1,0,1], isK: false, isInner: true  },
        { char: "א", val: 1,   b: [0,1,1,0], isK: false, isInner: true  },
        { char: "ז", val: 7,   b: [0,1,1,1], isK: false, isInner: false },
        { char: "מ", val: 40,  b: [1,0,0,0], isK: false, isInner: false },
        { char: "א", val: 1,   b: [1,0,0,1], isK: false, isInner: true  },
        { char: "פ", val: 80,  b: [1,0,1,0], isK: false, isInner: true  },
        { char: "ם", val: 600, b: [1,0,1,1], isK: false, isInner: false },
        { char: "מ", val: 40,  b: [1,1,0,0], isK: false, isInner: false },
        { char: "ר", val: 200, b: [1,1,0,1], isK: false, isInner: false },
        { char: "נ", val: 50,  b: [1,1,1,0], isK: false, isInner: false },
        { char: "ף", val: 800, b: [1,1,1,1], isK: false, isInner: false }
      ];

      var tNodeMeshes = [];
      var tKeystoneMat = new THREE.MeshStandardMaterial({ color: 0xFFD700, roughness: 0.1, metalness: 0.9 });
      var tSanctuaryMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, roughness: 0.2, metalness: 0.7 });
      var tOuterMat = new THREE.MeshStandardMaterial({ color: 0xD97706, roughness: 0.3, metalness: 0.4 });

      for (var ti = 0; ti < 16; ti++) {
        var td = tessVertData[ti];
        var tGeo = new THREE.SphereGeometry(td.isK ? 0.65 : (td.isInner ? 0.48 : 0.38), 24, 24);
        var tMat = td.isK ? tKeystoneMat : (td.isInner ? tSanctuaryMat : tOuterMat);
        var tMesh = new THREE.Mesh(tGeo, tMat);
        tMesh.userData = {
          index: ti,
          centered: [2 * td.b[0] - 1, 2 * td.b[1] - 1, 2 * td.b[2] - 1, 2 * td.b[3] - 1]
        };
        groupTesseract.add(tMesh);
        tNodeMeshes.push(tMesh);
      }

      // 32 Edge Line Segments
      var edgePositions = new Float32Array(32 * 2 * 3);
      var edgeColorsArr = new Float32Array(32 * 2 * 3);
      var edgeGeo = new THREE.BufferGeometry();
      edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
      edgeGeo.setAttribute('color', new THREE.BufferAttribute(edgeColorsArr, 3));
      var edgeMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75, linewidth: 1.5 });
      var edgeLinesMesh = new THREE.LineSegments(edgeGeo, edgeMat);
      groupTesseract.add(edgeLinesMesh);

      var edgePairs = [];
      var dimColors = [
        new THREE.Color(0x38BDF8), // W
        new THREE.Color(0x10B981), // Z
        new THREE.Color(0xF59E0B), // Y
        new THREE.Color(0xEF4444)  // X
      ];

      for (var eu = 0; eu < 16; eu++) {
        for (var ev = eu + 1; ev < 16; ev++) {
          var dBit = eu ^ ev;
          if ((dBit & (dBit - 1)) === 0) {
            var bIdx = Math.round(Math.log2(dBit));
            edgePairs.push({ u: eu, v: ev, color: dimColors[bIdx] || dimColors[0] });
          }
        }
      }

      // Gray Code Ribbon Line
      var ribbonSeq = [2, 6, 7, 5, 4, 12, 13, 15, 14, 10, 11, 9, 8, 0, 1, 3, 2];
      var ribbonPositions = new Float32Array(ribbonSeq.length * 3);
      var ribbonGeo = new THREE.BufferGeometry();
      ribbonGeo.setAttribute('position', new THREE.BufferAttribute(ribbonPositions, 3));
      var ribbonMat = new THREE.LineBasicMaterial({ color: 0xFFD700, linewidth: 3, transparent: true, opacity: 0.9 });
      var ribbonMesh = new THREE.Line(ribbonGeo, ribbonMat);
      groupTesseract.add(ribbonMesh);
      window.ribbonMesh = ribbonMesh;

      var sxw = document.getElementById('rot-xw');
      var syw = document.getElementById('rot-yw');
      var szw = document.getElementById('rot-zw');
      var scd = document.getElementById('cam-dist');
      if (sxw) sxw.addEventListener('input', function(e) { tAngles.xw = parseFloat(e.target.value); });
      if (syw) syw.addEventListener('input', function(e) { tAngles.yw = parseFloat(e.target.value); });
      if (szw) szw.addEventListener('input', function(e) { tAngles.zw = parseFloat(e.target.value); });
      if (scd) scd.addEventListener('input', function(e) { tCameraDist = parseFloat(e.target.value); });

      function updateMode(mode) {
        if (mode === 'cube') {
          groupCube.visible = true;
          groupMatrix.visible = false;
          groupTesseract.visible = false;
        } else if (mode === 'tesseract') {
          groupCube.visible = false;
          groupMatrix.visible = false;
          groupTesseract.visible = true;
        } else {
          groupCube.visible = false;
          groupMatrix.visible = true;
          groupTesseract.visible = false;
          cards.forEach(function(card) {
            if (mode === 'temple') {
              card.material = card.userData.isOuter ? outerMat : innerMat;
            } else {
              card.material = card.userData.isKeystone ? keystoneMat : baseMat;
            }
          });
        }
      }

      updateMode(currentView);
      window.renderScene = function(view) { updateMode(view); };

      function animate() {
        requestAnimationFrame(animate);
        if (groupCube.visible) {
          groupCube.rotation.y += 0.005;
          groupCube.rotation.x += 0.002;
        }
        if (groupTesseract.visible) {
          if (hyperSpin) {
            tAngles.xw += 0.008;
            tAngles.yw += 0.006;
            tAngles.zw += 0.004;
            if (sxw) sxw.value = (tAngles.xw % 6.283).toFixed(2);
            if (syw) syw.value = (tAngles.yw % 6.283).toFixed(2);
            if (szw) szw.value = (tAngles.zw % 6.283).toFixed(2);
          }

          var tScale = 3.8;
          var p3dCoords = [];
          for (var pi = 0; pi < 16; pi++) {
            var cCent = tNodeMeshes[pi].userData.centered;
            var rot = rotate4DJs(cCent, 'XW', tAngles.xw);
            rot = rotate4DJs(rot, 'YW', tAngles.yw);
            rot = rotate4DJs(rot, 'ZW', tAngles.zw);
            var pProj = project4DJs(rot, tCameraDist);
            var px = pProj[0] * tScale;
            var py = pProj[1] * tScale;
            var pz = pProj[2] * tScale;
            tNodeMeshes[pi].position.set(px, py, pz);
            p3dCoords.push([px, py, pz]);
          }

          var posAttr = edgeGeo.attributes.position;
          var colAttr = edgeGeo.attributes.color;
          for (var e = 0; e < edgePairs.length; e++) {
            var ep = edgePairs[e];
            var p1 = p3dCoords[ep.u];
            var p2 = p3dCoords[ep.v];
            var idx6 = e * 6;
            posAttr.array[idx6]     = p1[0];
            posAttr.array[idx6 + 1] = p1[1];
            posAttr.array[idx6 + 2] = p1[2];
            posAttr.array[idx6 + 3] = p2[0];
            posAttr.array[idx6 + 4] = p2[1];
            posAttr.array[idx6 + 5] = p2[2];

            colAttr.array[idx6]     = ep.color.r;
            colAttr.array[idx6 + 1] = ep.color.g;
            colAttr.array[idx6 + 2] = ep.color.b;
            colAttr.array[idx6 + 3] = ep.color.r;
            colAttr.array[idx6 + 4] = ep.color.g;
            colAttr.array[idx6 + 5] = ep.color.b;
          }
          posAttr.needsUpdate = true;
          colAttr.needsUpdate = true;

          if (showRibbon) {
            var rPosAttr = ribbonGeo.attributes.position;
            for (var rk = 0; rk < ribbonSeq.length; rk++) {
              var rCoord = p3dCoords[ribbonSeq[rk]];
              var rIdx3 = rk * 3;
              rPosAttr.array[rIdx3]     = rCoord[0];
              rPosAttr.array[rIdx3 + 1] = rCoord[1];
              rPosAttr.array[rIdx3 + 2] = rCoord[2];
            }
            rPosAttr.needsUpdate = true;
          }
        }
        controls.update();
        renderer.render(scene, camera);
      }
      animate();

      window.addEventListener('resize', function() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });
    }
  </script>
</body>
</html>`;
}
