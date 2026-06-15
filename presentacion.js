// Inicializar los iconos de Lucide
lucide.createIcons();

// =====================================================
// NAVEGACIÓN ENTRE DIAPOSITIVAS
// =====================================================

const container = document.getElementById('slides');
const slides = Array.from(document.querySelectorAll('.slide'));
const dotsContainer = document.getElementById('navDots');
const counterEl = document.getElementById('slideCounter');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

let currentIndex = 0;

// Crear un punto de navegación por cada diapositiva
slides.forEach((slide, i) => {
    const dot = document.createElement('button');
    dot.className = 'nav-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Ir a la diapositiva ${i + 1}`);
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
});
const dots = Array.from(dotsContainer.children);

function updateUI(index) {
    currentIndex = index;
    dots.forEach((d, i) => d.classList.toggle('active', i === index));
    counterEl.textContent = `${index + 1} / ${slides.length}`;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === slides.length - 1;
}

function goToSlide(index) {
    if (index < 0 || index >= slides.length) return;
    slides[index].scrollIntoView({ behavior: 'smooth' });
}

prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

// Navegación con teclado
document.addEventListener('keydown', (e) => {
    if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        goToSlide(currentIndex + 1);
    } else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        goToSlide(currentIndex - 1);
    }
});

// Detectar la diapositiva visible para animar y actualizar la UI
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        const index = slides.indexOf(entry.target);
        if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            updateUI(index);
            entry.target.classList.add('in-view');
        } else {
            entry.target.classList.remove('in-view');
        }
    });
}, { root: container, threshold: [0.5] });

slides.forEach(slide => observer.observe(slide));

// Estado inicial
updateUI(0);
slides[0].classList.add('in-view');

// =====================================================
// GRÁFICO DE BARRAS — Avance global hacia la meta del 10% (slide 5)
// =====================================================
//
// Porcentaje del océano mundial cubierto por Áreas Marinas Protegidas
// (AMP) a lo largo del tiempo. Datos verificados de UNEP / Protected
// Planet Report 2024 y el informe UNEP 2026.
//   - 2000: ~0.7% (2 millones de km²)
//   - 2010: ~3.9% (14 millones de km²)
//   - 2020: ~7.7% (28 millones de km²)
//   - 2024: ~8.2% (29+ millones de km², 18,200 AMP)
//   - 2026: ~10% (incremento del 2% respecto a 2024, según UNEP)

const progresoOceanicoData = [
    { anio: '2000', valor: 0.7 },
    { anio: '2010', valor: 3.9 },
    { anio: '2020', valor: 7.7 },
    { anio: '2024', valor: 8.2 },
    { anio: '2026', valor: 10.0 },
];

function getProgresoColor(valor) {
    if (valor >= 10) return 'rgba(16, 185, 129, 0.85)';  // emerald — meta alcanzada
    if (valor >= 7) return 'rgba(6, 182, 212, 0.85)';    // cyan — muy cerca
    if (valor >= 3) return 'rgba(59, 130, 246, 0.85)';   // blue — avance medio
    return 'rgba(251, 191, 36, 0.85)';                   // amber — etapa inicial
}
function getProgresoBorder(valor) {
    if (valor >= 10) return 'rgba(16, 185, 129, 1)';
    if (valor >= 7) return 'rgba(6, 182, 212, 1)';
    if (valor >= 3) return 'rgba(59, 130, 246, 1)';
    return 'rgba(251, 191, 36, 1)';
}

const ctxProgreso = document.getElementById('chartProgresoOceanico').getContext('2d');
new Chart(ctxProgreso, {
    type: 'bar',
    data: {
        labels: progresoOceanicoData.map(d => d.anio),
        datasets: [{
            label: '% del océano protegido',
            data: progresoOceanicoData.map(d => d.valor),
            backgroundColor: progresoOceanicoData.map(d => getProgresoColor(d.valor)),
            borderColor: progresoOceanicoData.map(d => getProgresoBorder(d.valor)),
            borderWidth: 2,
            borderRadius: 10,
            borderSkipped: false,
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1200, easing: 'easeOutQuart' },
        layout: { padding: { top: 36 } },
        scales: {
            y: {
                beginAtZero: true,
                max: 12,
                grid: { color: 'rgba(148, 163, 184, 0.15)' },
                ticks: {
                    callback: v => v + '%',
                    color: '#64748b',
                    font: { family: 'Poppins', size: 12 },
                },
            },
            x: {
                grid: { display: false },
                ticks: { color: '#1e3a5f', font: { family: 'Poppins', size: 13, weight: '600' } }
            }
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#0f172a',
                titleFont: { family: 'Poppins', weight: '600' },
                bodyFont: { family: 'Poppins' },
                cornerRadius: 8,
                padding: 12,
                callbacks: {
                    label: ctx => ` ${ctx.parsed.y}% del océano protegido`,
                    afterLabel: ctx => ctx.parsed.y >= 10 ? '✅ Meta ODS 14 alcanzada' : '⚠️ Aún por debajo de la meta (10%)',
                }
            },
        },
    },
    plugins: [{
        id: 'metaLineYValueLabels',
        afterDraw(chart) {
            const { ctx, scales: { x: xScale, y: yScale } } = chart;
            const yPos = yScale.getPixelForValue(10);

            // Línea punteada horizontal en la meta del 10%
            ctx.save();
            ctx.beginPath();
            ctx.setLineDash([6, 4]);
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
            ctx.lineWidth = 2;
            ctx.moveTo(xScale.left, yPos);
            ctx.lineTo(xScale.right, yPos);
            ctx.stroke();

            // Etiqueta de la meta
            const label = 'Meta ODS 14: 10%';
            ctx.font = '700 12px Poppins';
            ctx.textAlign = 'left';
            const textWidth = ctx.measureText(label).width;
            const padX = 8, padY = 4;
            const badgeX = xScale.left + 8;
            const badgeY = yPos - 10;
            ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
            ctx.beginPath();
            ctx.roundRect(badgeX - padX, badgeY - 12 - padY, textWidth + padX * 2, 18 + padY * 2, 6);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.fillText(label, badgeX, badgeY);

            // Etiquetas de valor sobre cada barra
            ctx.font = '800 15px Poppins';
            ctx.fillStyle = '#1e3a5f';
            ctx.textAlign = 'center';
            chart.getDatasetMeta(0).data.forEach((bar, i) => {
                ctx.fillText(`${progresoOceanicoData[i].valor}%`, bar.x, bar.y - 12);
            });
            ctx.restore();
        }
    }]
});

// =====================================================
// GRÁFICOS GAUGE — Métricas de redes sociales (slide 6)
// =====================================================
//
// Nota: estas métricas son ilustrativas, creadas con fines
// de esta presentación de concientización sobre el ODS 14.

function createGauge(canvasId, valor, colorPrincipal) {
    const colorPista = 'rgba(226, 232, 240, 0.7)';
    const ctx = document.getElementById(canvasId).getContext('2d');

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [valor, 100 - valor],
                backgroundColor: [colorPrincipal, colorPista],
                borderWidth: 0,
                borderRadius: 4,
            }]
        },
        options: {
            cutout: '74%',
            responsive: true,
            maintainAspectRatio: true,
            animation: { animateRotate: true, duration: 1600, easing: 'easeOutCirc' },
            plugins: {
                legend: { display: false },
                tooltip: { enabled: false },
            },
        },
        plugins: [{
            id: 'centerTextGauge',
            afterDraw(chart) {
                const { width, height, ctx } = chart;
                ctx.save();
                const fontSize = Math.min(width, height) / 4.2;
                ctx.font = `800 ${fontSize}px Poppins`;
                ctx.fillStyle = '#1e3a5f';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(`${valor}%`, width / 2, height / 2);
                ctx.restore();
            }
        }]
    });
}

createGauge('gaugeCTR', 14.6, 'rgba(6, 182, 212, 0.9)');
createGauge('gaugeParticipacion', 8.9, 'rgba(59, 130, 246, 0.9)');
createGauge('gaugePositivos', 93, 'rgba(16, 185, 129, 0.9)');
