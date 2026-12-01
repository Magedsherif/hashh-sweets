(function () {
  'use strict';

  var renderer = null;
  var scene = null;
  var camera = null;
  var mainGroup = null;
  var icingMat = null;
  var drizzleMat = null;
  var crumblesMesh = null;
  var pearlsMesh = null;
  var bgItems = [];
  var dustPoints = null;

  var crumbleTones = [];
  var pearlTones = [];

  var isRunning = false;
  var isInView = true;
  var rafId = null;
  var reducedMotion = false;

  var targetRotX = 0.48;
  var targetRotY = 0;
  var currentRotX = 0.48;
  var currentRotY = 0;
  var dragSpinY = 0;
  var dragVelY = 0;
  var isDragging = false;
  var lastPointerX = 0;

  var scrollSpin = 0;
  var scrollScale = 1;
  var scrollShiftY = 0;

  var currentIcingColor = new THREE.Color('#d95f82');
  var currentDrizzleColor = new THREE.Color('#9e1c3b');
  var currentCrumbleColor = new THREE.Color('#f6e8dc');
  var currentPearlColor = new THREE.Color('#fff5f8');
  var flavorAnim = null;

  var DOUGH_R = 0.94;
  var DOUGH_r = 0.50;

  function srgbColor(hex) {
    return new THREE.Color(hex).convertSRGBToLinear();
  }

  var REAL_FLAVORS = {
    pinkVelvet: {
      icing: '#ec7498',
      drizzle: '#a81f42',
      crumble: '#f7eadf',
      pearl: '#fff5f8',
      roughness: 0.24,
      clearcoat: 0.95
    },
    kinderBliss: {
      icing: '#c4834b',
      drizzle: '#f5e8d6',
      crumble: '#d9a973',
      pearl: '#5a2e16',
      roughness: 0.26,
      clearcoat: 0.90
    },
    royalPistachio: {
      icing: '#7aa63c',
      drizzle: '#f5ecda',
      crumble: '#94bd4f',
      pearl: '#d9a752',
      roughness: 0.28,
      clearcoat: 0.85
    },
    chocoTornado: {
      icing: '#38180c',
      drizzle: '#f6ede0',
      crumble: '#4d2210',
      pearl: '#d9a752',
      roughness: 0.18,
      clearcoat: 1.00
    },
    ferreroRoyal: {
      icing: '#522614',
      drizzle: '#291107',
      crumble: '#cfa063',
      pearl: '#e5b85b',
      roughness: 0.22,
      clearcoat: 0.95
    },
    goldenLotus: {
      icing: '#bc6f28',
      drizzle: '#874614',
      crumble: '#d48c42',
      pearl: '#f1d08e',
      roughness: 0.24,
      clearcoat: 0.92
    },
    whiteVelvet: {
      icing: '#f2e8d6',
      drizzle: '#36170b',
      crumble: '#421d0f',
      pearl: '#fffaf0',
      roughness: 0.22,
      clearcoat: 0.95
    },
    twistToot: {
      icing: '#7d204e',
      drizzle: '#de5286',
      crumble: '#521132',
      pearl: '#f7dce8',
      roughness: 0.20,
      clearcoat: 1.00
    }
  };

  function resolveFlavorPreset(flavorId) {
    if (REAL_FLAVORS[flavorId]) {
      return REAL_FLAVORS[flavorId];
    }
    var dataFlavor = window.HASHH_DATA && window.HASHH_DATA.FLAVORS && window.HASHH_DATA.FLAVORS[flavorId];
    if (dataFlavor) {
      return {
        icing: dataFlavor.icing,
        drizzle: dataFlavor.topping,
        crumble: dataFlavor.topping,
        pearl: '#f1d08e',
        roughness: 0.24,
        clearcoat: 0.92
      };
    }
    return REAL_FLAVORS.pinkVelvet;
  }

  function seededRand(seed) {
    var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function smoothstep(edge0, edge1, x) {
    var t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  // Deterministic organic hand-proofed dough displacement
  function doughLump(u, v) {
    return (
      0.014 * Math.sin(u * 3 + 0.5) * Math.cos(v * 2) +
      0.009 * Math.cos(u * 5 - 1.1) * Math.sin(v * 3 + 0.4) +
      0.006 * Math.sin(u * 9 + v * 2) +
      0.004 * Math.cos(u * 13 - v * 4)
    );
  }

  function donutSurface(u, v, extraOffset, outVec) {
    var rad = DOUGH_r + extraOffset + doughLump(u, v);
    var tube = DOUGH_R + rad * Math.cos(v);
    var x = tube * Math.cos(u);
    var y = rad * Math.sin(v) * 0.88;
    var z = tube * Math.sin(u);
    if (outVec) {
      outVec.set(x, y, z);
      return outVec;
    }
    return new THREE.Vector3(x, y, z);
  }

  function donutNormal(u, v, outVec) {
    var nx = Math.cos(v) * Math.cos(u);
    var ny = Math.sin(v) / 0.88;
    var nz = Math.cos(v) * Math.sin(u);
    var vec = outVec || new THREE.Vector3();
    return vec.set(nx, ny, nz).normalize();
  }

  // Procedural baked yeast-donut textures (equatorial fry-line + golden crust + pores)
  function createDoughTextures() {
    var size = 512;
    var colCanvas = document.createElement('canvas');
    var bumpCanvas = document.createElement('canvas');
    var roughCanvas = document.createElement('canvas');
    colCanvas.width = bumpCanvas.width = roughCanvas.width = size;
    colCanvas.height = bumpCanvas.height = roughCanvas.height = size;

    var colCtx = colCanvas.getContext('2d');
    var bumpCtx = bumpCanvas.getContext('2d');
    var roughCtx = roughCanvas.getContext('2d');

    var colImg = colCtx.createImageData(size, size);
    var bumpImg = bumpCtx.createImageData(size, size);
    var roughImg = roughCtx.createImageData(size, size);

    var cd = colImg.data;
    var bd = bumpImg.data;
    var rd = roughImg.data;

    for (var py = 0; py < size; py++) {
      var vAngle = (py / size) * Math.PI * 2;
      var absSin = Math.abs(Math.sin(vAngle));

      for (var px = 0; px < size; px++) {
        var uAngle = (px / size) * Math.PI * 2;
        var idx = (py * size + px) * 4;

        // Multi-scale organic mottled crust noise (periodic in x and y)
        var n1 = 0.5 + 0.5 * Math.sin(uAngle * 4 + Math.cos(vAngle * 3) * 1.4);
        var n2 = 0.5 + 0.5 * Math.cos(uAngle * 11 - vAngle * 5 + 0.7);
        var n3 = seededRand(px * 1.13 + py * 57.7);
        var n4 = seededRand(Math.floor(px / 2) * 3.7 + Math.floor(py / 2) * 91.3);

        // Wobbly natural fry-line transition
        var wave = 0.07 * Math.sin(uAngle * 6 + 0.4) + 0.04 * Math.cos(uAngle * 13);
        var fryFactor = Math.pow(Math.min(1, Math.max(0, absSin + wave)), 0.52);

        // Pale golden-cream proof band at equator -> rich caramelized crust on top/bottom
        var paleR = 236, paleG = 207, paleB = 156;
        var crustR = 178 + (n1 - 0.5) * 26 - n2 * 18;
        var crustG = 104 + (n1 - 0.5) * 20 - n2 * 15;
        var crustB = 38 + (n1 - 0.5) * 12 - n2 * 8;

        var r = paleR + (crustR - paleR) * fryFactor;
        var g = paleG + (crustG - paleG) * fryFactor;
        var b = paleB + (crustB - paleB) * fryFactor;

        // Fine fried pore & blister speckles
        var pore = (n3 * 0.55 + n4 * 0.45);
        if (pore < 0.22) {
          r -= 16 * fryFactor + 6;
          g -= 13 * fryFactor + 5;
          b -= 8 * fryFactor + 3;
        } else if (pore > 0.86) {
          r += 10;
          g += 8;
          b += 4;
        }

        cd[idx] = Math.max(0, Math.min(255, r));
        cd[idx + 1] = Math.max(0, Math.min(255, g));
        cd[idx + 2] = Math.max(0, Math.min(255, b));
        cd[idx + 3] = 255;

        // Bump height: tiny fried blisters & crust pores
        var bumpVal = Math.max(0, Math.min(255, 110 + n1 * 38 + n2 * 24 + pore * 65));
        bd[idx] = bd[idx + 1] = bd[idx + 2] = bumpVal;
        bd[idx + 3] = 255;

        // Roughness: 0.62 (slightly oil-sheen spots) to 0.94 (matte fried dough)
        var roughVal = Math.max(155, Math.min(242, 175 + (1 - fryFactor) * 22 + (pore - 0.5) * 45));
        rd[idx] = rd[idx + 1] = rd[idx + 2] = roughVal;
        rd[idx + 3] = 255;
      }
    }

    colCtx.putImageData(colImg, 0, 0);
    bumpCtx.putImageData(bumpImg, 0, 0);
    roughCtx.putImageData(roughImg, 0, 0);

    var map = new THREE.CanvasTexture(colCanvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(3, 1);
    if (THREE.sRGBEncoding !== undefined) {
      map.encoding = THREE.sRGBEncoding;
    }

    var bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(3, 1);

    var roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.repeat.set(3, 1);

    return { map: map, bumpMap: bumpMap, roughnessMap: roughnessMap };
  }

  // Procedural soft ganache ripple textures for glaze
  function createIcingTextures() {
    var size = 256;
    var bumpCanvas = document.createElement('canvas');
    var roughCanvas = document.createElement('canvas');
    bumpCanvas.width = roughCanvas.width = size;
    bumpCanvas.height = roughCanvas.height = size;

    var bumpCtx = bumpCanvas.getContext('2d');
    var roughCtx = roughCanvas.getContext('2d');
    var bumpImg = bumpCtx.createImageData(size, size);
    var roughImg = roughCtx.createImageData(size, size);

    var bd = bumpImg.data;
    var rd = roughImg.data;

    for (var py = 0; py < size; py++) {
      var vy = (py / size) * Math.PI * 2;
      for (var px = 0; px < size; px++) {
        var ux = (px / size) * Math.PI * 2;
        var idx = (py * size + px) * 4;

        var wave =
          0.5 +
          0.25 * Math.sin(ux * 3 + Math.sin(vy * 2) * 1.3) +
          0.15 * Math.cos(vy * 4 - ux * 2) +
          0.10 * seededRand(px * 0.7 + py * 19.3);

        var bVal = Math.max(0, Math.min(255, Math.round(wave * 255)));
        bd[idx] = bd[idx + 1] = bd[idx + 2] = bVal;
        bd[idx + 3] = 255;

        var rVal = Math.max(42, Math.min(92, Math.round(52 + wave * 34)));
        rd[idx] = rd[idx + 1] = rd[idx + 2] = rVal;
        rd[idx + 3] = 255;
      }
    }

    bumpCtx.putImageData(bumpImg, 0, 0);
    roughCtx.putImageData(roughImg, 0, 0);

    var bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(2, 1);

    var roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.repeat.set(2, 1);

    return { bumpMap: bumpMap, roughnessMap: roughnessMap };
  }

  function createCrumbleBumpTexture() {
    var size = 128;
    var canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    var ctx = canvas.getContext('2d');
    var img = ctx.createImageData(size, size);
    var d = img.data;
    for (var i = 0; i < size * size; i++) {
      var n = Math.floor(seededRand(i * 3.17) * 255);
      d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = n;
      d[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function buildDoughGeometry() {
    var uSegs = 140;
    var vSegs = 64;
    var geo = new THREE.BufferGeometry();
    var vertCount = (uSegs + 1) * (vSegs + 1);
    var positions = new Float32Array(vertCount * 3);
    var uvs = new Float32Array(vertCount * 2);
    var indices = [];
    var tmp = new THREE.Vector3();

    var pIdx = 0;
    var uvIdx = 0;
    for (var i = 0; i <= uSegs; i++) {
      var uFrac = i / uSegs;
      var u = uFrac * Math.PI * 2;
      for (var j = 0; j <= vSegs; j++) {
        var vFrac = j / vSegs;
        var v = vFrac * Math.PI * 2;
        donutSurface(u, v, 0, tmp);
        positions[pIdx++] = tmp.x;
        positions[pIdx++] = tmp.y;
        positions[pIdx++] = tmp.z;

        uvs[uvIdx++] = uFrac;
        uvs[uvIdx++] = vFrac;
      }
    }

    var stride = vSegs + 1;
    for (var ii = 0; ii < uSegs; ii++) {
      for (var jj = 0; jj < vSegs; jj++) {
        var a = ii * stride + jj;
        var b = ii * stride + (jj + 1);
        var c = (ii + 1) * stride + jj;
        var d = (ii + 1) * stride + (jj + 1);
        indices.push(a, b, d);
        indices.push(a, d, c);
      }
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function icingOuterAngle(u) {
    return (
      -0.06 -
      0.16 * (0.5 + 0.5 * Math.sin(u * 6 + 0.4)) -
      0.11 * (0.5 + 0.5 * Math.cos(u * 11 - 0.7)) -
      0.08 * (0.5 + 0.5 * Math.sin(u * 3 + 1.2))
    );
  }

  function icingInnerAngle(u) {
    return (
      Math.PI +
      0.04 +
      0.13 * (0.5 + 0.5 * Math.cos(u * 5 + 0.9)) +
      0.07 * (0.5 + 0.5 * Math.sin(u * 9))
    );
  }

  function icingOffsetAt(u, s) {
    var vOut = icingOuterAngle(u);
    var edgeRoll = smoothstep(0.0, 0.13, s) * smoothstep(1.0, 0.87, s);
    var dripWeight = Math.max(0, Math.min(1, (-vOut - 0.12) / 0.28));
    var dripBulge = 0.016 * smoothstep(0.05, 0.17, s) * (1 - smoothstep(0.17, 0.36, s)) * dripWeight;
    return -0.015 + (0.052 + dripBulge) * edgeRoll;
  }

  function icingVAt(u, s) {
    var vOut = icingOuterAngle(u);
    var vIn = icingInnerAngle(u);
    return vOut + s * (vIn - vOut);
  }

  function buildIcingGeometry() {
    var uSegs = 160;
    var vSegs = 44;
    var geo = new THREE.BufferGeometry();
    var vertCount = (uSegs + 1) * (vSegs + 1);
    var positions = new Float32Array(vertCount * 3);
    var uvs = new Float32Array(vertCount * 2);
    var indices = [];
    var tmp = new THREE.Vector3();

    var pIdx = 0;
    var uvIdx = 0;
    for (var i = 0; i <= uSegs; i++) {
      var uFrac = i / uSegs;
      var u = uFrac * Math.PI * 2;
      for (var j = 0; j <= vSegs; j++) {
        var s = j / vSegs;
        var v = icingVAt(u, s);
        var offset = icingOffsetAt(u, s);
        donutSurface(u, v, offset, tmp);
        positions[pIdx++] = tmp.x;
        positions[pIdx++] = tmp.y;
        positions[pIdx++] = tmp.z;

        uvs[uvIdx++] = uFrac;
        uvs[uvIdx++] = s;
      }
    }

    var stride = vSegs + 1;
    for (var ii = 0; ii < uSegs; ii++) {
      for (var jj = 0; jj < vSegs; jj++) {
        var a = ii * stride + jj;
        var b = ii * stride + (jj + 1);
        var c = (ii + 1) * stride + jj;
        var d = (ii + 1) * stride + (jj + 1);
        indices.push(a, b, d);
        indices.push(a, d, c);
      }
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Glossy 3D drizzled chocolate/caramel/berry ribbon wrapping the top crown
  function buildDrizzleGeometry() {
    var numPts = 240;
    var pts = [];
    var pos = new THREE.Vector3();
    var norm = new THREE.Vector3();

    for (var i = 0; i < numPts; i++) {
      var u = (i / numPts) * Math.PI * 2;
      var s = 0.50 + 0.22 * Math.sin(u * 14) + 0.05 * Math.cos(u * 7);
      var v = icingVAt(u, s);
      var offset = icingOffsetAt(u, s);
      donutSurface(u, v, offset, pos);
      donutNormal(u, v, norm);
      pos.addScaledVector(norm, 0.015);
      pts.push(pos.clone());
    }

    var curve = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
    return new THREE.TubeGeometry(curve, 320, 0.021, 8, true);
  }

  // Crushed roasted nuts / pistachio / cookie crumbles
  function buildCrumbles(count, preset) {
    var geo = new THREE.DodecahedronGeometry(0.030, 0);
    var mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.02,
      bumpMap: createCrumbleBumpTexture(),
      bumpScale: 0.018,
      envMapIntensity: 0.65
    });

    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    var dummy = new THREE.Object3D();
    var pos = new THREE.Vector3();
    var norm = new THREE.Vector3();
    var up = new THREE.Vector3(0, 1, 0);
    var quat = new THREE.Quaternion();
    var spinQuat = new THREE.Quaternion();
    var baseColor = srgbColor(preset.crumble);
    var col = new THREE.Color();

    crumbleTones = [];

    for (var i = 0; i < count; i++) {
      var u = seededRand(i * 1.73 + 0.5) * Math.PI * 2;
      var s = 0.23 + seededRand(i * 4.19 + 2.1) * 0.54;
      var v = icingVAt(u, s);
      var offset = icingOffsetAt(u, s);

      donutSurface(u, v, offset, pos);
      donutNormal(u, v, norm);

      var sx = 0.60 + seededRand(i * 7.1 + 1.0) * 0.75;
      var sy = 0.48 + seededRand(i * 9.3 + 2.0) * 0.45;
      var sz = 0.60 + seededRand(i * 11.7 + 3.0) * 0.75;

      pos.addScaledVector(norm, 0.015 * sy);
      dummy.position.copy(pos);

      quat.setFromUnitVectors(up, norm);
      spinQuat.setFromAxisAngle(norm, seededRand(i * 5.3) * Math.PI * 2);
      dummy.quaternion.multiplyQuaternions(spinQuat, quat);
      dummy.scale.set(sx, sy, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      var tone = 0.80 + seededRand(i * 13.7 + 4.2) * 0.36;
      crumbleTones.push(tone);
      col.copy(baseColor).multiplyScalar(tone);
      mesh.setColorAt(i, col);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return mesh;
  }

  // Glossy crisp patisserie pearls nestled into the glaze
  function buildPearls(count, preset) {
    var geo = new THREE.SphereGeometry(0.019, 10, 10);
    var mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.18,
      envMapIntensity: 1.15
    });

    var mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.castShadow = true;

    var dummy = new THREE.Object3D();
    var pos = new THREE.Vector3();
    var norm = new THREE.Vector3();
    var baseColor = srgbColor(preset.pearl);
    var col = new THREE.Color();

    pearlTones = [];

    for (var i = 0; i < count; i++) {
      var u = seededRand(i * 3.31 + 9.1) * Math.PI * 2;
      var s = 0.26 + seededRand(i * 6.13 + 5.4) * 0.48;
      var v = icingVAt(u, s);
      var offset = icingOffsetAt(u, s);

      donutSurface(u, v, offset, pos);
      donutNormal(u, v, norm);

      var sc = 0.78 + seededRand(i * 8.9) * 0.45;
      pos.addScaledVector(norm, 0.011 * sc);
      dummy.position.copy(pos);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      var tone = 0.90 + seededRand(i * 15.1) * 0.18;
      pearlTones.push(tone);
      col.copy(baseColor).multiplyScalar(tone);
      mesh.setColorAt(i, col);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    return mesh;
  }

  // Clean dark background (gold sugar dust only, no stray spheres)
  function buildBackgroundTreats() {
    return [];
  }

  function updateLayoutPlacement() {
    if (!mainGroup || !camera) return;
    var isMobile = window.innerWidth < 768;
    var isRtl = document.documentElement.dir === 'rtl';

    if (isMobile) {
      mainGroup.position.x = 0;
      mainGroup.position.y = 0.88 + scrollShiftY;
      var mScale = 0.76 * scrollScale;
      mainGroup.scale.set(mScale, mScale, mScale);
    } else {
      mainGroup.position.x = isRtl ? -1.42 : 1.42;
      mainGroup.position.y = 0.06 + scrollShiftY;
      var dScale = 1.08 * scrollScale;
      mainGroup.scale.set(dScale, dScale, dScale);
    }
  }

  function renderFrame(timeSec) {
    if (!renderer || !scene || !camera) return;

    if (!reducedMotion) {
      currentRotX += (targetRotX - currentRotX) * 0.06;
      currentRotY += (targetRotY - currentRotY) * 0.06;

      if (!isDragging) {
        dragSpinY += dragVelY;
        dragVelY *= 0.94;
      }

      mainGroup.rotation.x = currentRotX + Math.sin(timeSec * 0.85) * 0.07;
      mainGroup.rotation.y = currentRotY + dragSpinY + timeSec * 0.32 + scrollSpin;
      mainGroup.rotation.z = Math.cos(timeSec * 0.55) * 0.07;

      for (var i = 0; i < bgItems.length; i++) {
        var item = bgItems[i];
        item.mesh.position.y = item.baseY + Math.sin(timeSec * item.speed + item.phase) * 0.14;
        item.mesh.rotation.x += 0.003;
        item.mesh.rotation.y += 0.004;
      }

      if (dustPoints) {
        dustPoints.rotation.y = timeSec * 0.02;
        dustPoints.position.y = Math.sin(timeSec * 0.3) * 0.15;
      }
    } else {
      mainGroup.rotation.set(0.52, 0.35, 0.08);
    }

    updateLayoutPlacement();
    renderer.render(scene, camera);
  }

  function animate(now) {
    if (!isRunning || !isInView || reducedMotion) {
      rafId = null;
      return;
    }
    renderFrame(now * 0.001);
    rafId = window.requestAnimationFrame(animate);
  }

  function startLoop() {
    if (reducedMotion || isRunning || !isInView) return;
    isRunning = true;
    rafId = window.requestAnimationFrame(animate);
  }

  function stopLoop() {
    isRunning = false;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function setupScrollAnimation() {
    if (reducedMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    var state = { spin: 0, scale: 1, shiftY: 0 };
    gsap.to(state, {
      spin: Math.PI * 2.2,
      scale: 0.68,
      shiftY: -0.45,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      },
      onUpdate: function () {
        scrollSpin = state.spin;
        scrollScale = state.scale;
        scrollShiftY = state.shiftY;
      }
    });
  }

  function setFlavor(flavorId) {
    if (!icingMat || !drizzleMat || !crumblesMesh || !pearlsMesh) return;
    var preset = resolveFlavorPreset(flavorId);

    var targetIcing = srgbColor(preset.icing);
    var targetDrizzle = srgbColor(preset.drizzle);
    var targetCrumble = srgbColor(preset.crumble);
    var targetPearl = srgbColor(preset.pearl);

    var startIcing = currentIcingColor.clone();
    var startDrizzle = currentDrizzleColor.clone();
    var startCrumble = currentCrumbleColor.clone();
    var startPearl = currentPearlColor.clone();

    var startRough = icingMat.roughness;
    var startCoat = icingMat.clearcoat;

    if (flavorAnim) {
      window.cancelAnimationFrame(flavorAnim);
      flavorAnim = null;
    }

    var startTime = performance.now();
    var duration = reducedMotion ? 10 : 600;
    var crumbleCount = crumblesMesh.count;
    var pearlCount = pearlsMesh.count;
    var tempCol = new THREE.Color();

    function step(now) {
      var t = Math.min(1, (now - startTime) / duration);
      var eased = 1 - Math.pow(1 - t, 3);

      currentIcingColor.copy(startIcing).lerp(targetIcing, eased);
      currentDrizzleColor.copy(startDrizzle).lerp(targetDrizzle, eased);
      currentCrumbleColor.copy(startCrumble).lerp(targetCrumble, eased);
      currentPearlColor.copy(startPearl).lerp(targetPearl, eased);

      icingMat.color.copy(currentIcingColor);
      icingMat.roughness = startRough + (preset.roughness - startRough) * eased;
      icingMat.clearcoat = startCoat + (preset.clearcoat - startCoat) * eased;

      drizzleMat.color.copy(currentDrizzleColor);

      for (var i = 0; i < crumbleCount; i++) {
        tempCol.copy(currentCrumbleColor).multiplyScalar(crumbleTones[i] || 1);
        crumblesMesh.setColorAt(i, tempCol);
      }
      if (crumblesMesh.instanceColor) crumblesMesh.instanceColor.needsUpdate = true;

      for (var j = 0; j < pearlCount; j++) {
        tempCol.copy(currentPearlColor).multiplyScalar(pearlTones[j] || 1);
        pearlsMesh.setColorAt(j, tempCol);
      }
      if (pearlsMesh.instanceColor) pearlsMesh.instanceColor.needsUpdate = true;

      if (reducedMotion) {
        renderFrame(0);
      }

      if (t < 1) {
        flavorAnim = window.requestAnimationFrame(step);
      } else {
        flavorAnim = null;
      }
    }

    flavorAnim = window.requestAnimationFrame(step);
  }

  function handleResize(canvas) {
    if (!renderer || !camera || !canvas) return;
    var parent = canvas.parentElement;
    var width = parent ? parent.clientWidth : window.innerWidth;
    var height = parent ? parent.clientHeight : window.innerHeight;
    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    updateLayoutPlacement();
    if (reducedMotion) {
      renderFrame(0);
    }
  }

  function init(canvas) {
    if (!canvas || typeof THREE === 'undefined') {
      return false;
    }

    try {
      reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      var parent = canvas.parentElement;
      var width = parent ? parent.clientWidth : window.innerWidth;
      var height = parent ? parent.clientHeight : window.innerHeight;

      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.94;
      if (THREE.sRGBEncoding !== undefined) {
        renderer.outputEncoding = THREE.sRGBEncoding;
      }
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      scene = new THREE.Scene();
      scene.fog = new THREE.Fog(0x1e0d09, 6.5, 13);
      camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.15, 5.2);

      // Studio food-photography environment reflections
      try {
        var pmrem = new THREE.PMREMGenerator(renderer);
        var envScene = new THREE.Scene();
        envScene.background = new THREE.Color(0x1a0b07);
        var envDisposables = [];

        function addPanel(hex, intensity, pos, size) {
          var pGeo = new THREE.PlaneGeometry(size[0], size[1]);
          var pMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(hex).multiplyScalar(intensity),
            side: THREE.DoubleSide
          });
          var pMesh = new THREE.Mesh(pGeo, pMat);
          pMesh.position.set(pos[0], pos[1], pos[2]);
          pMesh.lookAt(0, 0, 0);
          envScene.add(pMesh);
          envDisposables.push(pGeo, pMat);
        }

        addPanel(0xfff1dc, 3.0, [0, 6, 3], [8, 4]);
        addPanel(0xf1d08e, 1.8, [-6, 1.5, 2], [3, 6]);
        addPanel(0xe7a1b0, 1.0, [6, -1, 1.5], [3, 5]);
        addPanel(0xffffff, 1.2, [0, 1, -7], [7, 3]);

        scene.environment = pmrem.fromScene(envScene, 0.04).texture;
        for (var dIdx = 0; dIdx < envDisposables.length; dIdx++) {
          envDisposables[dIdx].dispose();
        }
        pmrem.dispose();
      } catch (envErr) {
        // Continue without environment map if unsupported
      }

      // Studio food-photography lights + soft contact shadows
      var hemi = new THREE.HemisphereLight(0xffeede, 0x26100a, 0.48);
      scene.add(hemi);

      var keyLight = new THREE.DirectionalLight(0xfff0db, 1.85);
      keyLight.position.set(3.8, 5.5, 4.8);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 15;
      keyLight.shadow.camera.left = -2.2;
      keyLight.shadow.camera.right = 2.2;
      keyLight.shadow.camera.top = 2.2;
      keyLight.shadow.camera.bottom = -2.2;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.normalBias = 0.025;
      scene.add(keyLight);

      var goldRim = new THREE.PointLight(0xd9a752, 2.0, 18);
      goldRim.position.set(-4.2, 2.2, -2.5);
      scene.add(goldRim);

      var roseKicker = new THREE.PointLight(0xe7a1b0, 0.85, 16);
      roseKicker.position.set(3.8, -1.8, 2.8);
      scene.add(roseKicker);

      // Main 3D Donut Group
      mainGroup = new THREE.Group();

      var doughTex = createDoughTextures();
      var doughGeo = buildDoughGeometry();
      var doughMat = new THREE.MeshStandardMaterial({
        map: doughTex.map,
        bumpMap: doughTex.bumpMap,
        bumpScale: 0.022,
        roughnessMap: doughTex.roughnessMap,
        roughness: 1.0,
        metalness: 0.01,
        envMapIntensity: 0.42
      });
      var doughMesh = new THREE.Mesh(doughGeo, doughMat);
      doughMesh.castShadow = true;
      doughMesh.receiveShadow = true;
      mainGroup.add(doughMesh);

      var defaultPreset = resolveFlavorPreset('pinkVelvet');
      currentIcingColor = srgbColor(defaultPreset.icing);
      currentDrizzleColor = srgbColor(defaultPreset.drizzle);
      currentCrumbleColor = srgbColor(defaultPreset.crumble);
      currentPearlColor = srgbColor(defaultPreset.pearl);

      var icingTex = createIcingTextures();
      var icingGeo = buildIcingGeometry();
      icingMat = new THREE.MeshPhysicalMaterial({
        color: currentIcingColor.clone(),
        bumpMap: icingTex.bumpMap,
        bumpScale: 0.016,
        roughnessMap: icingTex.roughnessMap,
        roughness: defaultPreset.roughness,
        clearcoat: defaultPreset.clearcoat,
        clearcoatRoughness: 0.14,
        metalness: 0.0,
        envMapIntensity: 1.05
      });
      var icingMesh = new THREE.Mesh(icingGeo, icingMat);
      icingMesh.castShadow = true;
      icingMesh.receiveShadow = true;
      mainGroup.add(icingMesh);

      // Layer 1: Glossy 3D Drizzle Ribbon
      var drizzleGeo = buildDrizzleGeometry();
      drizzleMat = new THREE.MeshPhysicalMaterial({
        color: currentDrizzleColor.clone(),
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.10,
        metalness: 0.0,
        envMapIntensity: 1.15
      });
      var drizzleMesh = new THREE.Mesh(drizzleGeo, drizzleMat);
      drizzleMesh.castShadow = true;
      drizzleMesh.receiveShadow = true;
      mainGroup.add(drizzleMesh);

      // Layer 2: Crushed Roasted Nuts / Crumbles
      var crumbleCount = window.innerWidth < 768 ? 90 : 180;
      crumblesMesh = buildCrumbles(crumbleCount, defaultPreset);
      mainGroup.add(crumblesMesh);

      // Layer 3: Subtle Glossy Patisserie Pearls
      var pearlCount = window.innerWidth < 768 ? 30 : 55;
      pearlsMesh = buildPearls(pearlCount, defaultPreset);
      mainGroup.add(pearlsMesh);

      scene.add(mainGroup);

      bgItems = buildBackgroundTreats();

      // Gold sugar-dust particles
      var dustCount = window.innerWidth < 768 ? 110 : 240;
      var dustPositions = new Float32Array(dustCount * 3);
      for (var p = 0; p < dustCount; p++) {
        dustPositions[p * 3] = (Math.random() - 0.5) * 12;
        dustPositions[p * 3 + 1] = (Math.random() - 0.5) * 7;
        dustPositions[p * 3 + 2] = -4 + Math.random() * 5;
      }
      var dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
      var dustMat = new THREE.PointsMaterial({
        color: 0xf1d08e,
        size: 0.032,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        fog: false
      });
      dustPoints = new THREE.Points(dustGeo, dustMat);
      scene.add(dustPoints);

      updateLayoutPlacement();

      // Pointer parallax + gentle horizontal drag-to-spin
      var heroEl = document.getElementById('hero') || window;
      heroEl.addEventListener('pointermove', function (e) {
        if (reducedMotion) return;
        var nx = (e.clientX / window.innerWidth) * 2 - 1;
        var ny = (e.clientY / window.innerHeight) * 2 - 1;
        targetRotX = 0.48 + ny * 0.25;
        targetRotY = nx * 0.32;

        if (isDragging) {
          var dx = e.clientX - lastPointerX;
          lastPointerX = e.clientX;
          dragVelY = dx * 0.008;
          dragSpinY += dragVelY;
        }
      }, { passive: true });

      canvas.addEventListener('pointerdown', function (e) {
        if (reducedMotion) return;
        isDragging = true;
        lastPointerX = e.clientX;
        dragVelY = 0;
      }, { passive: true });

      window.addEventListener('pointerup', function () {
        isDragging = false;
      }, { passive: true });

      // Pause rendering when hero leaves viewport
      if ('IntersectionObserver' in window && parent) {
        var io = new IntersectionObserver(function (entries) {
          isInView = entries[0].isIntersecting;
          if (isInView) {
            startLoop();
          } else {
            stopLoop();
          }
        }, { threshold: 0.05 });
        io.observe(parent);
      }

      window.addEventListener('resize', function () {
        handleResize(canvas);
      });

      setupScrollAnimation();

      if (reducedMotion) {
        renderFrame(0);
      } else {
        startLoop();
      }

      return true;
    } catch (err) {
      return false;
    }
  }

  window.Hashh3D = {
    init: init,
    setFlavor: setFlavor,
    updateLayout: updateLayoutPlacement
  };
})();
