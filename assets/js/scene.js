/* مشهد 3D خفيف: مج / برواز بيتحفر عليهم الاسم */
import * as THREE from "three";

const stage = document.getElementById("stage");
if (stage) boot(stage);

function boot(stage) {
  let renderer;
  const small = window.innerWidth < 700;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: "low-power" });
  } catch (e) {
    stage.classList.add("no-webgl");
    return;
  }
  const maxDpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.35 : 1.75);
  renderer.setPixelRatio(maxDpr);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-label", "معاينة ثلاثية الأبعاد للاسم على المج");
  stage.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, 0.45, 5.4);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.HemisphereLight(0xfff6e6, 0x4a3b2c, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(2.6, 4.2, 3.4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffe9cf, 0.55);
  fill.position.set(-3.2, 1.2, 2.4);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.4);
  rim.position.set(0, 1.5, -3.5);
  scene.add(rim);

  /* ظل ناعم تحت الجسم */
  const shadowTex = makeShadow();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 4.4),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.16;
  scene.add(shadow);

  const pivot = new THREE.Group();
  scene.add(pivot);

  const mug = makeMug();
  const frame = makeFrame();
  pivot.add(mug.group, frame.group);
  frame.group.visible = false;

  let mode = "mug";
  let name = "اسمك";
  let dragOffset = 0, dragging = false, lastX = 0, idleT = 0;
  let running = true;

  setText(name);

  function setText(str) {
    name = (str || "").trim().slice(0, 20) || "اسمك";
    drawName(mug.texCanvas, name, "#5B3A22", "engrave");
    mug.texture.needsUpdate = true;
    drawName(frame.plateCanvas, name, "#3A2A18", "plate");
    frame.plateTex.needsUpdate = true;
  }

  function drawName(cv, text, color, style) {
    const ctx = cv.getContext("2d");
    const w = cv.width, h = cv.height;
    ctx.clearRect(0, 0, w, h);
    if (style === "plate") {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#D3AE66");
      g.addColorStop(0.5, "#B9924C");
      g.addColorStop(1, "#A87F3E");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    const max = w * 0.84;
    let size = Math.floor(h * (style === "plate" ? 0.52 : 0.34));
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = "rtl";
    do {
      ctx.font = (style === "plate" ? "700 " : "600 ") + size + 'px "IBM Plex Sans Arabic","Segoe UI",Tahoma,sans-serif';
      if (ctx.measureText(text).width <= max) break;
      size -= 4;
    } while (size > 14);
    ctx.save();
    ctx.shadowColor = "rgba(40,25,12,.35)";
    ctx.shadowBlur = style === "plate" ? 2 : 3;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = color;
    ctx.fillText(text, w / 2, h * (style === "plate" ? 0.54 : 0.5));
    ctx.restore();
  }

  function makeMug() {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfaf3e6, roughness: 0.42, metalness: 0.02, side: THREE.DoubleSide });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.94, 1.85, small ? 28 : 56, 1, true), bodyMat);
    group.add(body);

    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.955, 0.9, 1.78, small ? 22 : 40, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xe8dcc6, roughness: 0.9, side: THREE.BackSide })
    );
    group.add(inner);

    const bottom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.94, 0.94, 0.06, small ? 28 : 56),
      new THREE.MeshStandardMaterial({ color: 0xefe5d2, roughness: 0.6 })
    );
    bottom.position.y = -0.925;
    group.add(bottom);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(1.0, 0.042, 6, small ? 28 : 56),
      new THREE.MeshStandardMaterial({ color: 0xf3e9d7, roughness: 0.35 })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.925;
    group.add(rim);

    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.095, small ? 6 : 8, small ? 16 : 26, Math.PI * 1.45),
      new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.45 })
    );
    handle.position.set(0.98, 0.05, 0);
    handle.rotation.z = -Math.PI * 0.22;
    group.add(handle);

    const texCanvas = document.createElement("canvas");
    texCanvas.width = 1024; texCanvas.height = 512;
    const texture = new THREE.CanvasTexture(texCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const engrave = new THREE.Mesh(
      new THREE.CylinderGeometry(1.004, 0.966, 1.05, small ? 22 : 40, 1, true, -0.72, 1.44),
      new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
    );
    engrave.position.y = 0.06;
    group.add(engrave);

    group.position.y = 0.02;
    return { group, texture, texCanvas };
  }

  function makeFrame() {
    const group = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x9a6440, roughness: 0.62, metalness: 0.03 });
    const outer = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.35, 0.11), wood);
    group.add(outer);
    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(1.56, 2.1, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.85 })
    );
    mat.position.z = 0.055;
    group.add(mat);
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(1.22, 1.4),
      new THREE.MeshStandardMaterial({ color: 0xd8c8ad, roughness: 0.9 })
    );
    photo.position.set(0, 0.26, 0.085);
    group.add(photo);
    const sun = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, small ? 14 : 24),
      new THREE.MeshBasicMaterial({ color: 0xb8573a, transparent: true, opacity: 0.5 })
    );
    sun.position.set(0.28, 0.62, 0.09);
    group.add(sun);

    const plateCanvas = document.createElement("canvas");
    plateCanvas.width = 1024; plateCanvas.height = 300;
    const plateTex = new THREE.CanvasTexture(plateCanvas);
    plateTex.colorSpace = THREE.SRGBColorSpace;
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.16, 0.34),
      new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45, metalness: 0.25 })
    );
    plate.position.set(0, -0.76, 0.09);
    group.add(plate);

    group.rotation.x = -0.04;
    return { group, plateTex, plateCanvas };
  }

  function makeShadow() {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, "rgba(80,58,38,.35)");
    g.addColorStop(0.55, "rgba(80,58,38,.12)");
    g.addColorStop(1, "rgba(80,58,38,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 1.1 ? 6.35 : 5.5;
    camera.updateProjectionMatrix();
  }

  let raf = null, t0 = performance.now();
  function loop(now) {
    if (!running) { raf = null; return; }
    const t = (now - t0) / 1000;
    if (!dragging) {
      dragOffset *= 0.94;
      const sway = Math.sin(t * 0.45) * 0.26;
      pivot.rotation.y = sway + dragOffset;
    } else {
      pivot.rotation.y = dragOffset;
    }
    pivot.position.y = Math.sin(t * 0.8) * 0.02;
    renderer.render(scene, camera);
    if (!stage.classList.contains("ready")) stage.classList.add("ready");
    raf = requestAnimationFrame(loop);
  }

  function start() { if (!raf) { running = true; raf = requestAnimationFrame(loop); } }
  function stop() { running = false; if (raf) { cancelAnimationFrame(raf); raf = null; } }

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    dragOffset += (e.clientX - lastX) * 0.008;
    dragOffset = Math.max(-1.1, Math.min(1.1, dragOffset));
    lastX = e.clientX;
  });
  canvas.addEventListener("pointerup", () => { dragging = false; });
  canvas.addEventListener("pointercancel", () => { dragging = false; });

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
  window.addEventListener("resize", resize);
  resize();
  start();

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((en) => { en.isIntersecting ? start() : stop(); });
    }, { threshold: 0.05 }).observe(stage);
  }
  document.addEventListener("visibilitychange", () => { document.hidden ? stop() : start(); });

  window.BESMAK3D = {
    setName: setText,
    setMode: (m) => {
      mode = m === "frame" ? "frame" : "mug";
      mug.group.visible = mode === "mug";
      frame.group.visible = mode === "frame";
      pivot.rotation.y = 0;
      dragOffset = 0;
    },
    getMode: () => mode
  };
  window.__besmak3d = true;
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => setText(name));
  }
}
