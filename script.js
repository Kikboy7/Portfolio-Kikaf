const cards = document.querySelectorAll('.project, .skills-grid article, .metrics article');

cards.forEach(function (card) {
    card.addEventListener('mousemove', function (event) {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        card.style.background = `
            radial-gradient(circle at ${x}px ${y}px, rgba(79, 140, 255, 0.18), transparent 32%),
            rgba(14, 22, 39, 0.86)
        `;
    });

    card.addEventListener('mouseleave', function () {
        card.style.background = '';
    });
});
