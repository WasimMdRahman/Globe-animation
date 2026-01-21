const canvas = document.getElementById("bg");
const ctx = canvas.getContext("2d");

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

const CENTER = () => ({
  x: canvas.width / 2,
  y: canvas.height / 2
});

const RADIUS = () => Math.min(canvas.width, canvas.height) * 0.28;
const POINT_COUNT = 850;
const CONNECTION_DISTANCE = 0.22;

let rotation = 0;
let points = [];

/* ===============================
   Fibonacci Sphere (Even spacing)
================================ */
function generateGlobe() {
  points = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < POINT_COUNT; i++) {
    const y = 1 - (i / (POINT_COUNT - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = goldenAngle * i;

    points.push({
      x: Math.cos(theta) * radius,
      y: y,
      z: Math.sin(theta) * radius
    });
  }
}
generateGlobe();

function project(p) {
  const scale = 1 / (1 + p.z * 0.7);
  return {
    x: CENTER().x + p.x * RADIUS() * scale,
    y: CENTER().y + p.y * RADIUS() * scale,
    alpha: scale
  };
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  rotation += 0.002;

  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);

  const rotated = points.map(p => ({
    x: p.x * cos - p.z * sin,
    y: p.y,
    z: p.x * sin + p.z * cos
  }));

  /* ===== Draw connections ===== */
  for (let i = 0; i < rotated.length; i++) {
    for (let j = i + 1; j < rotated.length; j++) {
      const dx = rotated[i].x - rotated[j].x;
      const dy = rotated[i].y - rotated[j].y;
      const dz = rotated[i].z - rotated[j].z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

      if (dist < CONNECTION_DISTANCE) {
        const p1 = project(rotated[i]);
        const p2 = project(rotated[j]);
        const opacity = (1 - dist / CONNECTION_DISTANCE) * p1.alpha * 0.35;

        ctx.strokeStyle = `rgba(0,0,0,${opacity})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
    }
  }

  /* ===== Draw points ===== */
  rotated.forEach(p => {
    const pos = project(p);
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 1.3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0,0,0,${pos.alpha * 0.75})`;
    ctx.fill();
  });

  requestAnimationFrame(animate);
}

animate();
