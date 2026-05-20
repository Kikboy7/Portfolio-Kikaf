const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
let width = 0;
let height = 0;
let points = [];

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    points = Array.from({ length: Math.min(90, Math.floor(width / 18)) }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55
    }));
}

function draw() {
    ctx.clearRect(0, 0, width, height);

    points.forEach((point, index) => {
        point.x += point.vx;
        point.y += point.vy;

        if (point.x < 0 || point.x > width) {
            point.vx *= -1;
        }

        if (point.y < 0 || point.y > height) {
            point.vy *= -1;
        }

        ctx.beginPath();
        ctx.arc(point.x, point.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 232, 255, 0.65)';
        ctx.fill();

        for (let i = index + 1; i < points.length; i++) {
            const other = points[i];
            const dx = point.x - other.x;
            const dy = point.y - other.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 145) {
                ctx.beginPath();
                ctx.moveTo(point.x, point.y);
                ctx.lineTo(other.x, other.y);
                ctx.strokeStyle = `rgba(255, 255, 255, ${0.12 - distance / 1400})`;
                ctx.stroke();
            }
        }
    });

    requestAnimationFrame(draw);
}

document.querySelectorAll('.stack-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.stack-tab').forEach((item) => item.classList.remove('active'));
        document.querySelectorAll('.stack-panel').forEach((panel) => panel.classList.remove('active'));

        tab.classList.add('active');
        document.getElementById(tab.dataset.target).classList.add('active');
    });
});

window.addEventListener('resize', resize);
resize();
draw();
