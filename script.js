const canvas = document.querySelector('#scene');
const context = canvas?.getContext('2d');

if (context) {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const colors = ['#38e8ff', '#38e8ff', '#38e8ff', '#ff4fd8', '#a6ff7a'];
    let width;
    let height;
    let points = [];
    let frame = 0;
    let lastTime = 0;

    function drawScene(time = 0) {
        const step = motion.matches ? 0 : (lastTime ? Math.min(2, (time - lastTime) / 16.67) : 1);
        lastTime = time;
        context.clearRect(0, 0, width, height);
        for (const point of points) {
            point.x += point.vx * step;
            point.y += point.vy * step;
            if (point.x < 0 || point.x > width) {
                point.x = Math.max(0, Math.min(width, point.x));
                point.vx *= -1;
            }
            if (point.y < 0 || point.y > height) {
                point.y = Math.max(0, Math.min(height, point.y));
                point.vy *= -1;
            }
        }

        const reach = width < 600 ? 120 : 145;
        points.forEach((point, index) => {
            context.beginPath();
            context.arc(point.x, point.y, 1.8, 0, 2 * Math.PI);
            context.fillStyle = point.color;
            context.globalAlpha = 0.68;
            context.fill();

            for (let i = index + 1; i < points.length; i++) {
                const other = points[i];
                const distance = Math.hypot(point.x - other.x, point.y - other.y);
                if (distance >= reach) continue;
                context.beginPath();
                context.moveTo(point.x, point.y);
                context.lineTo(other.x, other.y);
                context.strokeStyle = point.color;
                context.globalAlpha = (1 - distance / reach) * 0.31;
                context.stroke();
            }
        });
        context.globalAlpha = 1;
        if (!motion.matches) frame = requestAnimationFrame(drawScene);
    }

    function resetScene() {
        cancelAnimationFrame(frame);
        lastTime = 0;
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        const scale = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
        context.setTransform(scale, 0, 0, scale, 0, 0);

        points = Array.from({ length: Math.min(90, Math.max(30, Math.floor(width / 16))) }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.55,
            vy: (Math.random() - 0.5) * 0.55,
            color: colors[Math.floor(Math.random() * colors.length)]
        }));
        drawScene();
    }

    window.addEventListener('resize', resetScene);
    motion.addEventListener('change', resetScene);
    resetScene();
}

const dialog = document.querySelector('#presentation');
if (dialog && typeof dialog.showModal === 'function') {
    document.documentElement.classList.add('with-actions');
    const title = document.querySelector('#slide-title');
    const copy = document.querySelector('#slide-text');
    const count = document.querySelector('#slide-count');
    const previous = document.querySelector('#previous');
    const next = document.querySelector('#next');
    let slides = [];
    let current = 0;

    function showSlide(index) {
        current = Math.max(0, Math.min(index, slides.length - 1));
        title.textContent = slides[current].querySelector('h4').textContent;
        copy.textContent = slides[current].querySelector('p').textContent;
        count.textContent = (current + 1) + ' / ' + slides.length;
        previous.disabled = current === 0;
        next.disabled = current === slides.length - 1;
    }

    document.querySelectorAll('[data-present]').forEach(button => {
        button.addEventListener('click', () => {
            const id = button.dataset.present;
            slides = Array.from(document.querySelectorAll('#' + id + '-oral li'));
            document.querySelector('#slide-project').textContent = document.querySelector('#' + id + '-title').textContent;
            showSlide(0);
            dialog.showModal();
        });
    });

    previous.addEventListener('click', () => showSlide(current - 1));
    next.addEventListener('click', () => showSlide(current + 1));
    dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            showSlide(current + (event.key === 'ArrowLeft' ? -1 : 1));
        }
    });
}

document.querySelectorAll('[data-print]').forEach(button => {
    button.addEventListener('click', () => {
        const dossier = document.getElementById(button.dataset.print);
        const oral = dossier.querySelector('.oral');
        const wasOpen = oral.open;
        document.body.classList.add('print-one');
        dossier.classList.add('print-target');
        oral.open = true;
        try {
            window.print();
        } finally {
            oral.open = wasOpen;
            document.body.classList.remove('print-one');
            dossier.classList.remove('print-target');
        }
    });
});
