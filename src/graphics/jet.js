import * as T from "three";

// Cross sections run from tail to nose in metres. The seam is under the cabin.
function shell(profile, segments = 64) {
  const pos = [],
    uv = [],
    indices = [];
  for (let j = 0; j < profile.length; j++) {
    const [x, r, y = 0, width = r] = profile[j];
    for (let i = 0; i <= segments; i++) {
      const a = (2 * Math.PI * i) / segments;
      pos.push(x, y - r * Math.cos(a), width * Math.sin(a));
      uv.push((x + 19) / 38, i / segments);
      const k = pos.length / 3 - 1;
      if (i && j)
        indices.push(
          k - segments - 2,
          k - 1,
          k,
          k - segments - 2,
          k,
          k - segments - 1,
        );
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function livery(art, logo, macaw) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 704;
  const g = canvas.getContext("2d");
  g.scale(0.5, 0.5);
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 4096, 1408);
  // Each half of the texture covers one side from the crown to the keel.
  for (const side of [1, -1]) {
    g.save();
    g.translate(0, 704);
    g.scale(1, side);
    // Stretch the trailing ribbons along the cabin, preserving the face
    // between the last windows and the windscreen on both sides.
    const row = macaw ? 444 : 0;
    const top = macaw ? 56 : 136;
    const height = macaw ? 558 : 540;
    g.drawImage(art, 0, row, 1200, 443, 0, top, 2910, height);
    g.drawImage(art, 1200, row, 574, 443, 2910, top, macaw ? 680 : 820, height);
    g.strokeStyle = "#8998a1";
    g.lineWidth = 1;
    for (let k = 690; k < 3650; k += 151) {
      g.globalAlpha = 0.26;
      g.strokeRect(k, 0, 151, 704);
    }
    g.globalAlpha = 1;
    for (let x = 674; x < 3490; x += 66) {
      const door = [674, 1994, 2060, 3446].includes(x);
      if (door) {
        g.strokeStyle = "#637887";
        g.lineWidth = 3;
        g.beginPath();
        g.roundRect(x - 37, 210, 77, 218, 18);
        g.stroke();
        g.fillStyle = "#263b49";
        g.fillRect(x - 6, 353, 20, 5);
      }
      g.fillStyle = "#a1b4bc";
      g.beginPath();
      g.roundRect(x - 14, 277, 28, 43, 13);
      g.fill();
      g.fillStyle = "#102832";
      g.beginPath();
      g.roundRect(x - 11, 280, 22, 36, 11);
      g.fill();
    }
    // Wrap the windscreen around the sloping nose.
    const glass = g.createLinearGradient(0, 78, 0, 305);
    glass.addColorStop(0, "#152e42");
    glass.addColorStop(0.54, "#365769");
    glass.addColorStop(0.65, "#11202e");
    glass.addColorStop(1, "#030c13");
    g.fillStyle = glass;
    g.strokeStyle = "#b4c4cc";
    g.lineWidth = 4;
    for (const points of [
      [
        [3570, 260],
        [3624, 235],
        [3648, 291],
        [3570, 307],
      ],
      [
        [3627, 232],
        [3704, 175],
        [3743, 245],
        [3653, 290],
      ],
      [
        [3706, 171],
        [3765, 4],
        [3853, 4],
        [3746, 241],
      ],
    ]) {
      g.beginPath();
      points.forEach(([x, y]) => g.lineTo(x, y));
      g.closePath();
      g.fill();
      g.stroke();
    }
    g.strokeStyle = "#607784";
    g.lineWidth = 1.7;
    g.beginPath();
    g.moveTo(3885, 0);
    g.quadraticCurveTo(3860, 370, 3935, 704);
    g.stroke();
    g.fillStyle = "#354d58";
    g.fillRect(3730, 341, 20, 5);
    g.fillStyle = "#91b7bb";
    g.fillRect(701, 410, 76, 5);
    // Cargo hatches and recessed service panels below the window line.
    if (side === 1) {
      for (const x of [830, 3010]) {
        g.beginPath();
        g.roundRect(x, 380, 185, 162, 10);
        g.stroke();
        g.fillStyle = "#6f7f85";
        g.fillRect(x + 70, 512, 41, 10);
      }
    }
    g.translate(2220, 232);
    g.scale(side, 1);
    g.fillStyle = "#990020";
    g.beginPath();
    g.roundRect(-475, -185, 950, 200, 90);
    g.fill();
    g.drawImage(logo, -420, -167, 840, 164);
    g.restore();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Keep both paints resident. Only the reveal position changes on scroll.
function dressCabin(hull, art, logo) {
  hull.map = livery(art, logo, false);
  const feathers = livery(art, logo, true);
  const progress = { value: 0 };
  hull.onBeforeCompile = (shader) => {
    shader.uniforms.feathers = { value: feathers };
    shader.uniforms.reveal = progress;
    shader.fragmentShader = `
      uniform sampler2D feathers;
      uniform float reveal;
      ${shader.fragmentShader}
    `.replace(
      "#include <map_fragment>",
      `
      float front = 1.12 - 1.24 * reveal;
      float curve = 0.09 * abs(vMapUv.y - 0.5);
      float blend = smoothstep(front - 0.07, front + 0.07, vMapUv.x + curve);
      diffuseColor *= mix(texture2D(map, vMapUv), texture2D(feathers, vMapUv), blend);
    `,
    );
  };
  hull.addEventListener("dispose", () => feathers.dispose());
  return (value) => {
    progress.value = value;
  };
}

// Project the same white ribbon onto both sides of the fin and nacelles.
function ribbonPaint(mark) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const g = canvas.getContext("2d");
  g.fillStyle = "#990020";
  g.fillRect(0, 0, 256, 256);
  g.drawImage(mark, 23, 23, 210, 210);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return new T.MeshStandardMaterial({
    map,
    roughness: 0.35,
    metalness: 0.12,
    side: T.DoubleSide,
  });
}

function projectRibbon(mesh, x, y, size) {
  const { position } = mesh.geometry.attributes;
  const uv = [];
  for (let i = 0; i < position.count; i++) {
    uv.push(
      0.5 + (position.getX(i) - x) / size,
      0.5 + (position.getY(i) - y) / size,
    );
  }
  mesh.geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
}

export function buildJet(art, logo, mark) {
  const group = new T.Group();
  const paint = (color, shine = 50) =>
    new T.MeshStandardMaterial({
      color,
      roughness: shine === 95 ? 0.245 : shine === 75 ? 0.32 : 0.39,
      metalness: shine === 95 ? 0.82 : 0.12,
      side: T.DoubleSide,
    });
  const white = paint(0xe4e1da),
    crimson = paint(0xa50025),
    ribbon = ribbonPaint(mark),
    steel = paint(0xbcc4c8, 95),
    dark = paint(0x101923),
    black = paint(0x020406);
  function add(geo, material, x = 0, y = 0, z = 0, parent = group) {
    const obj = new T.Mesh(geo, material);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  const hull = paint(0xffffff, 75);
  group.userData.setLivery = dressCabin(hull, art, logo);
  group.userData.cabin = hull;
  group.userData.lights = [];
  const windows = document.createElement("canvas");
  windows.width = 2048;
  windows.height = 704;
  const glass = windows.getContext("2d");
  glass.fillStyle = "#ffbf79";
  for (let x = 674; x < 3490; x += 66) {
    if (x % 5 === 0) continue;
    for (const y of [352 - 149, 352 + 149]) {
      glass.beginPath();
      glass.roundRect(x / 2 - 5, y - 8, 10, 16, 4);
      glass.fill();
    }
  }
  hull.emissiveMap = new T.CanvasTexture(windows);
  hull.emissive.setHex(0xffefd7);
  const flare = document.createElement("canvas");
  flare.width = flare.height = 64;
  const ctx = flare.getContext("2d");
  const falloff = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  falloff.addColorStop(0, "#fff");
  falloff.addColorStop(0.16, "#ffffffbb");
  falloff.addColorStop(0.4, "#ffffff44");
  falloff.addColorStop(1, "#ffffff00");
  ctx.fillStyle = falloff;
  ctx.fillRect(0, 0, 64, 64);
  const halo = new T.CanvasTexture(flare);

  const seam = paint(0x61737b, 95);
  function piping(coords, r, mat) {
    const curve = new T.CatmullRomCurve3(
      coords.map((point) => new T.Vector3(...point)),
    );
    add(
      new T.TubeGeometry(curve, Math.max(coords.length * 4, 8), r, 6, false),
      mat,
    );
  }
  // Smooth the silhouette between the measured fuselage sections.
  function fuselage(stations) {
    const points = new T.CatmullRomCurve3(
      stations.map(([x, r, y = 0]) => new T.Vector3(x, r, y)),
    );
    const widths = new T.CatmullRomCurve3(
      stations.map(([x, r, y = 0, w = r]) => new T.Vector3(x, w, y)),
    );
    return shell(
      points
        .getPoints(144)
        .map(({ x, y, z }, j) => [x, y, z, widths.getPoint(j / 144).y]),
      96,
    );
  }
  add(
    fuselage([
      [-19, 0.04, 1.08],
      [-18.7, 0.24, 1.06],
      [-17, 0.6, 0.95],
      [-14, 1.22, 0.64],
      [-11, 1.76, 0.22],
      [-9, 1.96, 0.03],
      [-7, 2],
      [11.8, 2],
      [13.6, 1.97],
      [14.6, 1.88, -0.035],
      [15.4, 1.68, -0.14],
      [16.35, 1.33, -0.32, 1.43],
      [17.25, 1.06, -0.43, 1.12],
      [18, 0.81, -0.48, 0.9],
      [18.55, 0.56, -0.51],
      [18.88, 0.29, -0.53],
      [19, 0.01, -0.53],
    ]),
    hull,
  );
  // Loft closed airfoil sections for the wings, fins and winglets.
  function foil(stations, material, vertical = false) {
    const vertices = [],
      faces = [];
    const profile = [
      [0, 0],
      [0.035, 0.55],
      [0.16, 0.95],
      [0.38, 1],
      [0.72, 0.52],
      [1, 0],
      [0.72, -0.31],
      [0.32, -0.56],
      [0.1, -0.45],
    ];
    const n = profile.length;
    stations.forEach(([span, y, front, chord, thickness], i) => {
      profile.forEach(([u, v], j) => {
        const h = y + thickness * v;
        vertices.push(
          front - u * chord,
          vertical ? span : h,
          vertical ? h : span,
        );
        const a = i * n + j,
          b = i * n + ((j + 1) % n);
        if (i) faces.push(a - n, b - n, a, b - n, b, a);
        if ((!i || i === stations.length - 1) && j > 0 && j < n - 1)
          faces.push(i * n, a, a + 1);
      });
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    return add(geo, material);
  }
  const fin = foil(
    [
      [1.3, 0, -9.3, 7.6, 0.32],
      [2.6, 0, -11.5, 5.5, 0.29],
      [7, 0, -15.2, 2.4, 0.12],
      [7.25, 0, -15.55, 1.95, 0.08],
    ],
    ribbon,
    true,
  );
  projectRibbon(fin, -15.35, 4.3, 3.35);
  // Upper fairing, aerials and anti-collision lens.
  const dome = add(new T.SphereGeometry(1, 32, 14), white, -5.8, 1.93);
  dome.scale.set(1.11, 0.24, 0.42);
  for (const x of [8.4, -8.3])
    foil(
      [
        [1.94, 0, x, 0.31, 0.034],
        [2.36, 0, x - 0.16, 0.14, 0.021],
      ],
      white,
      true,
    );
  add(
    new T.SphereGeometry(0.084, 12, 8),
    new T.MeshBasicMaterial({ color: 0xff4422 }),
    2.5,
    2,
    0,
  );
  for (const s of [-1, 1]) {
    // Bare leading edge, flap divisions and inspection seams.
    piping(
      [
        [3.67, -0.575, 2 * s],
        [2.5, -0.54, 4 * s],
        [0.85, -0.31, 7 * s],
        [-4.6, 0.89, 16.9 * s],
        [-5, 1.22, 17.45 * s],
      ],
      0.053,
      steel,
    );
    piping(
      [
        [-2.69, -0.344, 4 * s],
        [-2.54, -0.163, 7 * s],
        [-5.71, 0.945, 16.9 * s],
      ],
      0.025,
      seam,
    );
    piping(
      [
        [2.15, -0.197, 4 * s],
        [0.58, -0.088, 7 * s],
        [-4.71, 0.98, 16.9 * s],
      ],
      0.017,
      seam,
    );
    for (const span of [7, 9.5, 12, 14.5]) {
      const t = (span - 7) / 9.9,
        x = 0.85 - 5.45 * t,
        y = -0.31 + 1.2 * t,
        chord = 4.7 - 3.16 * t,
        thick = 0.27 - 0.18 * t;
      piping(
        [
          [x - 0.72 * chord, y + 0.52 * thick + 0.01, span * s],
          [x - chord, y, span * s],
        ],
        0.021,
        seam,
      );
    }

    foil(
      [
        [s, 0.8, -11.3, 4.5, 0.24],
        [s * 6.7, 1.9, -16.1, 1.55, 0.09],
      ],
      white,
    );
    foil(
      [
        [s, -0.64, 4.2, 9, 0.5],
        [4 * s, -0.54, 2.5, 7.2, 0.41],
        [7 * s, -0.31, 0.85, 4.7, 0.27],
        [16.9 * s, 0.89, -4.6, 1.54, 0.09],
        [17.45 * s, 1.22, -5, 1.27, 0.06],
      ],
      white,
    );
    foil(
      [
        [17.43 * s, 1.21, -5, 1.27, 0.06],
        [17.72 * s, 1.71, -5.25, 1.08, 0.05],
        [18.05 * s, 3.16, -6.15, 0.42, 0.04],
      ],
      crimson,
    );
    for (const z of [6.5, 10, 13.5]) {
      const x = -4.6 - (z - 6.5) * 0.19;
      add(
        shell(
          [
            [-1.3, 0.01],
            [-0.6, 0.13],
            [0.7, 0.16],
            [1.5, 0.02],
          ],
          16,
        ),
        white,
        x,
        -0.59 + (z - 6.5) * 0.13,
        s * z,
      );
    }
    const z = 5.86 * s;
    foil(
      [
        [-1.45, z, 3.8, 5, 0.16],
        [-0.45, z, 2.8, 4, 0.15],
      ],
      steel,
      true,
    );
    const y = -2.22;
    for (const [x, r] of [
      [0.24, 1.213],
      [1.36, 1.315],
      [3.55, 1.315],
    ]) {
      const ring = add(new T.TorusGeometry(r, 0.018, 6, 64), steel, x, y, z);
      ring.rotation.y = Math.PI / 2;
    }
    const intake = add(
      new T.TorusGeometry(1.145, 0.083, 12, 64),
      steel,
      4.185,
      y,
      z,
    );
    intake.rotation.y = Math.PI / 2;

    const nacelle = add(
      shell([
        [-1, 0.8],
        [0.2, 1.2],
        [1, 1.31],
        [3.6, 1.31],
        [4.1, 1.25],
      ]),
      ribbon,
      0,
      y,
      z,
    );
    projectRibbon(nacelle, 2, 0, 2.7);
    add(
      shell([
        [4.1, 1.25],
        [4.22, 1.21],
        [4.25, 1.13],
        [4.16, 1.06],
        [3.94, 1.04],
      ]),
      steel,
      0,
      y,
      z,
    );
    add(
      shell([
        [3.94, 1.04],
        [3.52, 1.025],
        [3.5, 0.001],
      ]),
      black,
      0,
      y,
      z,
    );
    add(
      shell([
        [-2.3, 0.08],
        [-1, 0.64],
        [-0.4, 0.65],
      ]),
      dark,
      0,
      y,
      z,
    );
    add(
      shell([
        [-1.26, 0.78],
        [-0.52, 1],
      ]),
      steel,
      0,
      y,
      z,
    );
    const fan = new T.Group();
    group.add(fan);
    fan.position.set(3.65, y, z);
    fan.name = "fan";
    // Swept and twisted turbine blades with a polished leading edge.
    const blade = new T.BufferGeometry();
    const points = [],
      faces = [];
    for (let j = 0; j <= 10; j++) {
      const t = j / 10,
        r = 0.17 + t * 0.86,
        sweep = 0.23 * t * t - 0.08 * t;
      points.push(0.038 * t, r, sweep, -0.045, r, sweep + 0.15 * r);
      if (j) {
        const a = j * 2;
        faces.push(a - 2, a - 1, a, a, a - 1, a + 1);
      }
    }
    blade.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    blade.setIndex(faces);
    blade.computeVertexNormals();
    const blades = new T.InstancedMesh(blade, paint(0x677784, 95), 26);
    for (let k = 0; k < 26; k++)
      blades.setMatrixAt(k, new T.Matrix4().makeRotationX((k * Math.PI) / 13));
    fan.add(blades);
    const spiral = [];
    for (let n = 0; n <= 28; n++) {
      const f = n / 28,
        a = f * 7,
        r = 0.15 * f;
      spiral.push(
        new T.Vector3(0.445 - 0.19 * f, Math.cos(a) * r, Math.sin(a) * r),
      );
    }
    add(
      new T.TubeGeometry(new T.CatmullRomCurve3(spiral), 32, 0.022, 5, false),
      white,
      0,
      0,
      0,
      fan,
    );
    add(
      shell(
        [
          [3.51, 0.235],
          [3.86, 0.19],
          [4.09, 0.012],
        ],
        24,
      ),
      steel,
      0,
      y,
      z,
    );
    const lamp = new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        color: s > 0 ? 0x26ffce : 0xff4226,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    lamp.position.set(-5, 1.21, 17.45 * s);
    lamp.scale.setScalar(1.8);
    group.userData.lights.push(lamp);
    group.add(lamp);
    add(
      new T.SphereGeometry(0.092, 10, 8),
      new T.MeshBasicMaterial({ color: s > 0 ? 0x00ffbd : 0xff4929 }),
      -5,
      1.21,
      17.45 * s,
    );
  }
  const gear = new T.Group();
  group.add(gear);
  group.userData.gear = gear;
  for (const [x, z] of [
    [13, 0],
    [-2, 3],
    [-2, -3],
  ]) {
    add(new T.CylinderGeometry(0.12, 0.15, 3.6), steel, x, -2.65, z, gear);
    const radius = x > 0 ? 0.38 : 0.56;
    for (const side of [-1, 1]) {
      const wheel = add(
        new T.CylinderGeometry(radius, radius, 0.34, 24),
        dark,
        x,
        -5 + radius,
        z + side * 0.24,
        gear,
      );
      wheel.rotation.x = Math.PI / 2;
      const hub = add(
        new T.CylinderGeometry(radius * 0.53, radius * 0.53, 0.36, 20),
        steel,
        x,
        -5 + radius,
        z + side * 0.24,
        gear,
      );
      hub.rotation.x = Math.PI / 2;
    }
  }
  return group;
}
