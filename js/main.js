const root = document.querySelector("#three-scene");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelector("#year").textContent = new Date().getFullYear();

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));

// Lightweight Three.js metallic centerpiece. If WebGL is unavailable, the CSS rings remain visible.
try {
  const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, root.clientWidth / root.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 8);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.setSize(root.clientWidth, root.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  root.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const key = new THREE.PointLight(0xffffff, 75, 30); key.position.set(3, 4, 5); scene.add(key);
  const red = new THREE.PointLight(0xed1727, 38, 20); red.position.set(-4, -1, 3); scene.add(red);
  const group = new THREE.Group(); scene.add(group);

  const chrome = new THREE.MeshStandardMaterial({ color: 0xd8dce2, metalness: 0.95, roughness: 0.2 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x242830, metalness: 0.8, roughness: 0.32 });
  const redMat = new THREE.MeshStandardMaterial({ color: 0xe91628, metalness: 0.65, roughness: 0.24, emissive: 0x4b0008 });
  const torus = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.055, 16, 120), chrome);
  torus.rotation.x = Math.PI * 0.16; group.add(torus);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.025, 12, 100), redMat);
  inner.rotation.x = Math.PI * 0.16; inner.rotation.z = 0.45; group.add(inner);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.88, 1), dark);
  group.add(core);
  const coreEdges = new THREE.LineSegments(new THREE.EdgesGeometry(core.geometry), new THREE.LineBasicMaterial({ color: 0x9da3ad, transparent: true, opacity: 0.75 }));
  coreEdges.scale.setScalar(1.005); group.add(coreEdges);
  const bars = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.45 - i * 0.22, 0.035, 0.035), i === 1 ? chrome : redMat);
    bar.position.set(0, -1.12 - i * 0.12, 0.05); bars.add(bar);
  }
  group.add(bars);
  const particles = new THREE.BufferGeometry();
  const points = [];
  for (let i = 0; i < 260; i++) {
    const a = Math.random() * Math.PI * 2, r = 1.9 + Math.random() * 1.1;
    points.push(Math.cos(a) * r, (Math.random() - 0.5) * 3.8, Math.sin(a) * r * 0.25);
  }
  particles.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  const dust = new THREE.Points(particles, new THREE.PointsMaterial({ color: 0xc9cbd0, size: 0.018, transparent: true, opacity: 0.65 }));
  group.add(dust);

  const resize = () => {
    const w = root.clientWidth, h = root.clientHeight;
    camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
  };
  window.addEventListener("resize", resize);
  let frame;
  const render = () => {
    if (!reducedMotion) {
      group.rotation.y += 0.0035;
      group.rotation.x = Math.sin(performance.now() * 0.00045) * 0.08;
      dust.rotation.y -= 0.0008;
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };
  render();
  window.addEventListener("pagehide", () => { cancelAnimationFrame(frame); renderer.dispose(); }, { once: true });
} catch (error) {
  root.innerHTML = '<div class="fallback-mark" aria-hidden="true">GG</div>';
  const style = document.createElement("style");
  style.textContent = '.fallback-mark{height:100%;display:grid;place-items:center;font:900 150px Barlow Condensed,sans-serif;color:#c9cbd0;text-shadow:5px 8px 0 #ed1727}';
  document.head.appendChild(style);
}

window.addEventListener("load", () => {
  if (window.gsap && window.ScrollTrigger && !reducedMotion) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from(".hero-copy > *", { y: 25, opacity: 0, duration: 0.8, stagger: 0.12, ease: "power3.out" });
    gsap.utils.toArray(".service-card").forEach((card, i) => {
      gsap.from(card, { y: 35, opacity: 0, duration: 0.7, delay: i * 0.06, scrollTrigger: { trigger: card, start: "top 88%" } });
    });
    gsap.from(".intro-content > *, .contact-layout > *", { y: 35, opacity: 0, duration: 0.8, stagger: 0.15, scrollTrigger: { trigger: ".intro", start: "top 75%" } });
  }
});

// Local booking-request preview: no data is sent or stored.
const bookingDialog = document.querySelector("#booking-dialog");
const bookingForm = document.querySelector("#booking-form");
const bookingService = document.querySelector("#booking-service");
const bookingStatus = document.querySelector("#booking-status");
document.querySelectorAll(".book-trigger").forEach(button => {
  button.addEventListener("click", () => {
    if (button.dataset.service) bookingService.value = button.dataset.service;
    bookingStatus.textContent = "";
    bookingDialog.showModal();
  });
});
document.querySelector(".dialog-close").addEventListener("click", () => bookingDialog.close());
bookingDialog.addEventListener("click", event => {
  if (event.target === bookingDialog) bookingDialog.close();
});
bookingForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(bookingForm);
  const date = data.get("date");
  const day = new Date(date + "T12:00:00").getDay();
  if (day === 0 || day === 6) {
    bookingStatus.textContent = "Garage Gebara is closed on Saturdays and Sundays. Please choose Monday to Friday.";
    return;
  }
  bookingStatus.textContent = `Demo request preview: ${data.get("service")} for ${data.get("name")} on ${date} at ${data.get("time")}. No booking was sent. To make a real appointment, contact Garage Gebara on WhatsApp or call 03 326 115.`;
});
