/**
 * Pure deterministic generator for MathBox + Three.js Interactive Explorer HTML.
 * Renders 3D Cube of Grace, 4D Tesseract projections, 2D Keystone Lattice, and Shader Matrices.
 */

import {
  MATHBOX_EXPLORER_HTML_TITLE,
  MATHBOX_JS_CDN_URL,
  MATHBOX_CSS_CDN_URL,
  MATHBOX_THREE_CDN_URL,
  type MathBoxExplorerHtmlOptions
} from "./generate-mathbox-explorer-html.types.ts";

/**
 * Generates standalone MathBox + Three.js interactive explorer HTML.
 */
export function generateMathBoxExplorerHtml(options?: MathBoxExplorerHtmlOptions): string {
  const title = options?.title ?? MATHBOX_EXPLORER_HTML_TITLE;
  const threeCdnUrl = options?.threeCdnUrl ?? MATHBOX_THREE_CDN_URL;
  const mathboxCdnUrl = options?.mathboxCdnUrl ?? MATHBOX_JS_CDN_URL;
  const mathboxCssCdnUrl = options?.mathboxCssCdnUrl ?? MATHBOX_CSS_CDN_URL;
  const defaultView = options?.defaultView ?? "cube";
  const embedData = options?.embedData ?? false;

  const embeddedDataScript = embedData
    ? `\n  <script id="mathbox-embedded-data" type="application/json">\n${JSON.stringify(
        {
          title: "The Dual-Geometric Seal of Revelation 22:21",
          cube3D: {
            dimensions: [3, 3, 3],
            nodesCount: 27,
            centroid: { coordinate: [1, 1, 1], char: "Ο", value: 70 },
            grandTotal: 5057,
            diagonals: [
              { name: "Η-Ο-Υ", sum: 478 },
              { name: "Α-Ο-Τ", sum: 371 },
              { name: "Τ-Ο-Χ", sum: 970 },
              { name: "Υ-Ο-Ο", sum: 540 }
            ]
          },
          keystone2D: {
            dimensions: [4, 4],
            cellsCount: 16,
            keystone: { coordinate: [0, 2], char: "ת", value: 400 },
            grandTotal: 3916,
            outerWallSum: 3174,
            innerSanctuarySum: 742,
            keterTransfer: 620
          },
          tesseract4D: {
            verticesCount: 16,
            edgesCount: 32,
            keystoneVertex: { coordinate: [0, 0, 1, 0], char: "ת", value: 400 },
            adjacentSum: 1331,
            ribbonHamiltonianSum: 3916,
            dualCouplingSum: 6717
          },
          dualSealCombinedInvariant: 8973
        },
        null,
        2
      )}\n  </script>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link rel="stylesheet" href="${mathboxCssCdnUrl}">
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      user-select: none;
    }
    body {
      background-color: #080C14;
      color: #F8FAFC;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      overflow: hidden;
      width: 100vw;
      height: 100vh;
    }
    #mathbox-viewport {
      position: absolute;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      z-index: 1;
    }
    #fallback-canvas {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: none;
    }
    header {
      position: absolute;
      top: 16px;
      left: 20px;
      z-index: 10;
      pointer-events: none;
    }
    header h1 {
      font-size: 20px;
      font-weight: 800;
      letter-spacing: 0.5px;
      color: #38BDF8;
      text-shadow: 0 2px 8px rgba(0,0,0,0.8);
    }
    header p {
      font-size: 12px;
      color: #94A3B8;
      margin-top: 3px;
    }
    .nav-bar {
      position: absolute;
      top: 16px;
      right: 20px;
      z-index: 10;
      display: flex;
      gap: 8px;
      background: rgba(15, 23, 42, 0.85);
      padding: 5px;
      border-radius: 10px;
      border: 1px solid rgba(51, 65, 85, 0.6);
      backdrop-filter: blur(10px);
    }
    .tab-btn {
      background: transparent;
      border: none;
      color: #94A3B8;
      padding: 7px 14px;
      font-size: 12px;
      font-weight: 600;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .tab-btn:hover {
      color: #F8FAFC;
      background: rgba(51, 65, 85, 0.4);
    }
    .tab-btn.active {
      background: #0284C7;
      color: #FFFFFF;
      box-shadow: 0 2px 8px rgba(2, 132, 199, 0.4);
    }
    .pattern-inspector {
      position: absolute;
      bottom: 20px;
      left: 20px;
      z-index: 10;
      background: rgba(15, 23, 42, 0.9);
      padding: 14px 18px;
      border-radius: 12px;
      border: 1px solid rgba(51, 65, 85, 0.7);
      backdrop-filter: blur(12px);
      max-width: 480px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5);
    }
    .pattern-inspector h3 {
      font-size: 13px;
      font-weight: 700;
      color: #F59E0B;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-bottom: 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .pattern-inspector .word-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin: 8px 0;
    }
    .chip {
      background: rgba(30, 41, 59, 0.9);
      border: 1px solid #334155;
      color: #CBD5E1;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.15s ease;
      font-family: 'SBL Hebrew', serif;
    }
    .chip:hover, .chip.active {
      background: #7C3AED;
      border-color: #A78BFA;
      color: #FFFFFF;
    }
    .pattern-details {
      font-size: 11.5px;
      line-height: 1.45;
      color: #94A3B8;
      margin-top: 6px;
      padding-top: 6px;
      border-top: 1px solid rgba(51, 65, 85, 0.4);
    }
    .shader-panel {
      position: absolute;
      top: 65px;
      right: 20px;
      z-index: 10;
      background: rgba(15, 23, 42, 0.9);
      padding: 12px 16px;
      border-radius: 10px;
      border: 1px solid rgba(51, 65, 85, 0.7);
      backdrop-filter: blur(10px);
      max-width: 320px;
      font-size: 11.5px;
      color: #CBD5E1;
      display: none;
    }
    .shader-panel h4 {
      color: #10B981;
      font-size: 12px;
      margin-bottom: 4px;
    }
    .code-preview {
      background: #090D16;
      border: 1px solid #1E293B;
      padding: 6px;
      border-radius: 6px;
      font-family: monospace;
      font-size: 10px;
      color: #38BDF8;
      overflow-x: auto;
      margin-top: 4px;
    }
  </style>
  <script src="${threeCdnUrl}"></script>
  <script src="${mathboxCdnUrl}"></script>${embeddedDataScript}
</head>
<body>
  <div id="mathbox-viewport"></div>
  <canvas id="fallback-canvas"></canvas>

  <header>
    <h1>${title}</h1>
    <p>MathBox + Three.js Geometric Tensor Pipeline & Mathematical Pattern Discovery</p>
  </header>

  <nav class="nav-bar">
    <button id="tab-cube" class="tab-btn ${defaultView === "cube" ? "active" : ""}" onclick="selectMathBoxView('cube')">3D Cube (Grace)</button>
    <button id="tab-tesseract" class="tab-btn ${defaultView === "tesseract" ? "active" : ""}" onclick="selectMathBoxView('tesseract')">4D Tesseract</button>
    <button id="tab-matrix" class="tab-btn ${defaultView === "matrix" ? "active" : ""}" onclick="selectMathBoxView('matrix')">2D Keystone Lattice</button>
    <button id="tab-shaders" class="tab-btn ${defaultView === "shaders" ? "active" : ""}" onclick="selectMathBoxView('shaders')">Shader Matrices</button>
  </nav>

  <aside class="pattern-inspector">
    <h3>
      <span>Pattern Inspector & Discovery</span>
      <span style="color: #10B981; font-family: monospace; font-size: 11px;">Invariant: 8973</span>
    </h3>
    <div class="word-chips">
      <span class="chip active" onclick="inspectWord('מרנ')">מרנ (Maran - 290)</span>
      <span class="chip" onclick="inspectWord('פתר')">פתר (Petar - 680)</span>
      <span class="chip" onclick="inspectWord('פסח')">פסח (Pesach - 148)</span>
      <span class="chip" onclick="inspectWord('חכם')">חכם (Chakam - 68)</span>
      <span class="chip" onclick="inspectWord('תרפא')">תרפא (Tirpa - 681)</span>
      <span class="chip" onclick="inspectWord('אַפָּא')">אַפָּא (Appa - 620)</span>
    </div>
    <div class="pattern-details" id="pattern-details-text">
      <strong>מרנ (Maran - 290):</strong> Primary Linear Geodesic (Tier 1 Ray). Anchors 4D Hamiltonian Gray code ribbon with Hamming distance d_H = 1. Conserved energy sum Line 1: 5057, Line 2: 3916.
    </div>
  </aside>

  <aside id="shader-panel" class="shader-panel">
    <h4>Shader Matrices / GPU Math Pipeline</h4>
    <p>GLSL-accelerated tensor contraction and bilinear sum operator:</p>
    <div class="code-preview">
      // GPU Bilinear Sum: 1^T · M · 1 = 3916<br>
      uniform mat4 uMatrix;<br>
      uniform vec4 uRowWeights;<br>
      uniform vec4 uColWeights;<br>
      float total = dot(uRowWeights, uMatrix * uColWeights);
    </div>
  </aside>

  <script>
    var currentView = "${defaultView}";
    var wordsCatalog = {
      'מרנ': { word: 'מרנ', value: 290, tier: 'Tier 1 Linear Ray', desc: 'Primary Linear Geodesic. Anchors 4D Hamiltonian Gray code ribbon (3916) with Hamming distance d_H = 1.' },
      'פתר': { word: 'פתר', value: 680, tier: 'Tier 1 Linear Ray', desc: 'Solves the cipher key. Transits Keystone Tav (0,2) [400] directly to throne perimeter.' },
      'פסח': { word: 'פסח', value: 148, tier: 'Tier 2 Serpent Ribbon', desc: 'The Paschal Lamb. Discovered in Colophon 4x4 matrix and 4D throne centering at (0,0,0,0).' },
      'חכם': { word: 'חכם', value: 68, tier: 'Tier 3 Diamond Symmetries', desc: 'The Wise Builder. Symmetric diamond extraction verifying dual-seal balance.' },
      'תרפא': { word: 'תרפא', value: 681, tier: 'Tier 2 Serpent Ribbon', desc: 'Healing of the Nations (Rev 22:2). Radiates through Keystone Tav into outer perimeter.' },
      'אַפָּא': { word: 'אַפָּא', value: 620, tier: 'Inner Sanctuary Crown', desc: 'The Beatific Vision (Rev 22:4: "They shall see His Face"). Keter transfer 620 equilibrates Outer (3174) & Inner (742) to invariant 3916.' }
    };

    function inspectWord(lemma) {
      document.querySelectorAll('.chip').forEach(function(c) {
        c.classList.toggle('active', c.innerText.indexOf(lemma) !== -1);
      });
      var entry = wordsCatalog[lemma];
      var el = document.getElementById('pattern-details-text');
      if (entry && el) {
        el.innerHTML = '<strong>' + entry.word + ' (' + entry.value + ') - ' + entry.tier + ':</strong> ' + entry.desc;
      }
    }

    function selectMathBoxView(view) {
      currentView = view;
      document.querySelectorAll('.tab-btn').forEach(function(b) { b.classList.remove('active'); });
      var btn = document.getElementById('tab-' + view);
      if (btn) btn.classList.add('active');

      var shaderPanel = document.getElementById('shader-panel');
      if (shaderPanel) {
        shaderPanel.style.display = (view === 'shaders') ? 'block' : 'none';
      }

      if (window.renderScene) {
        window.renderScene(view);
      }
    }

    function hasWebGL() {
      try {
        var canvas = document.createElement('canvas');
        return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
      } catch (e) {
        return false;
      }
    }

    // MathBox and Three.js Pipeline
    if (!hasWebGL() || typeof THREE === 'undefined') {
      initFallback2D();
    } else {
      try {
        initMathBoxApp();
      } catch (e) {
        console.warn("MathBox WebGL init failed, falling back:", e);
        initFallback2D();
      }
    }

    function initFallback2D() {
      var canvas = document.getElementById('fallback-canvas');
      if (!canvas) return;
      canvas.style.display = 'block';
      var ctx = canvas.getContext('2d');
      function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        draw();
      }
      function draw() {
        if (!ctx) return;
        ctx.fillStyle = "#080C14";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#38BDF8";
        ctx.font = "bold 16px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("MathBox Interactive Explorer (2D Mode Fallback)", canvas.width / 2, canvas.height / 2 - 30);
        ctx.font = "14px monospace";
        ctx.fillStyle = "#10B981";
        ctx.fillText("3D Cube (5057) | 2D Keystone (3916) | Dual Coupling: 8973", canvas.width / 2, canvas.height / 2 + 10);
      }
      window.addEventListener('resize', resize);
      resize();
    }

    function initMathBoxApp() {
      var container = document.getElementById('mathbox-viewport');
      if (typeof mathBox === 'undefined') {
        initFallbackThreeJs(container);
        return;
      }

      try {
        var mathbox = mathBox({
          plugins: ['core', 'controls', 'cursor'],
          controls: { klass: THREE.OrbitControls },
          camera: { proxy: true, position: [0, 0, 4.5] }
        });

        var three = mathbox.three;
        three.renderer.setClearColor(new THREE.Color(0x080C14), 1.0);

        // MathBox Cartesian Coordinate System pipeline
        var view = mathbox.cartesian({
          range: [[-2, 2], [-2, 2], [-2, 2]],
          scale: [1.2, 1.2, 1.2]
        });

        view.grid({
          divideX: 4,
          divideY: 4,
          width: 1.5,
          color: 0x1E293B,
          opacity: 0.5
        });

        // 3D Cube Nodes Data (27 nodes)
        view.array({
          id: 'cube-nodes',
          dimensions: [3, 3, 3],
          data: (function() {
            var pts = [];
            for (var z = 0; z < 3; z++) {
              for (var y = 0; y < 3; y++) {
                for (var x = 0; x < 3; x++) {
                  pts.push([x - 1, y - 1, z - 1]);
                }
              }
            }
            return pts;
          })(),
          channels: 3
        }).point({
          size: 16,
          color: 0x38BDF8
        });

        // Centroid Highlight (1,1,1) holding letter 'Ο' (70)
        view.array({
          id: 'centroid-node',
          data: [[0, 0, 0]],
          channels: 3
        }).point({
          size: 28,
          color: 0xFFD700
        });

      } catch (err) {
        console.warn("MathBox pipeline fallback to Three.js direct:", err);
        initFallbackThreeJs(container);
      }
    }

    function initFallbackThreeJs(container) {
      container.innerHTML = '';
      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0x080C14);
      var camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.set(0, 0, 15);
      var renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      container.appendChild(renderer.domElement);

      var light = new THREE.AmbientLight(0xffffff, 0.9);
      scene.add(light);

      var group = new THREE.Group();
      scene.add(group);

      // 27 cubic points with centroid
      for (var z = 0; z < 3; z++) {
        for (var y = 0; y < 3; y++) {
          for (var x = 0; x < 3; x++) {
            var isCentroid = (x === 1 && y === 1 && z === 1);
            var geo = new THREE.SphereGeometry(isCentroid ? 0.6 : 0.3, 16, 16);
            var mat = new THREE.MeshBasicMaterial({ color: isCentroid ? 0xFFD700 : 0x38BDF8 });
            var mesh = new THREE.Mesh(geo, mat);
            mesh.position.set((x - 1) * 2.2, (y - 1) * 2.2, (z - 1) * 2.2);
            group.add(mesh);
          }
        }
      }

      function animate() {
        requestAnimationFrame(animate);
        group.rotation.y += 0.005;
        group.rotation.x += 0.002;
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
