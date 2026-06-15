// Inicializar los iconos de Lucide
lucide.createIcons();

// Lógica para el Lightbox (Galería de imágenes)
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');

// Función para abrir la imagen en grande
function openLightbox(imageSrc) {
    lightboxImg.src = imageSrc;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden'; // Evita el scroll del fondo
}

// Función para cerrar la imagen
function closeLightbox() {
    lightbox.classList.remove('active');
    setTimeout(() => {
        lightboxImg.src = ''; // Limpiar src tras la animación
    }, 300);
    document.body.style.overflow = 'auto'; // Restaura el scroll
}

// Cerrar el lightbox si se hace clic fuera de la imagen
lightbox.addEventListener('click', function(e) {
    if (e.target === lightbox) {
        closeLightbox();
    }
});

// Cerrar con la tecla "Escape"
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && lightbox.classList.contains('active')) {
        closeLightbox();
    }
});

// =====================================================
// CHART.JS — Progreso de Áreas Marinas Protegidas (AMP)
// =====================================================
//
// Librería utilizada: Chart.js v4.4.7
// CDN: https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js
//
// Propósito de esta sección:
// Visualizar el porcentaje de aguas territoriales que cada país ha
// designado como Áreas Marinas Protegidas (AMP), en relación con la
// meta global del ODS 14 (Objetivo de Desarrollo Sostenible 14),
// que establece proteger al menos el 10% de las zonas costeras y marinas.
//
// Se utilizan dos tipos de gráficos de Chart.js:
//   1. Gráfico de barras horizontales → compara 12 países lado a lado.
//   2. Gráficos de dona (doughnut) → muestran el progreso individual
//      de 6 países seleccionados como indicadores tipo "gauge".
//
// Fuente de datos: Indicador ODS 14.5.1 del Banco Mundial y la Base
// de Datos Mundial de Áreas Protegidas (WDPA).
// =====================================================

/**
 * DATOS DE PAÍSES
 * Array de objetos con la información de cada país:
 *   - pais:  Nombre del país (string)
 *   - valor: Porcentaje de aguas territoriales protegidas (number)
 *   - emoji: Bandera del país en formato emoji para las etiquetas (string)
 */
const paisesData = [
    { pais: 'Palaos',          valor: 83.3, emoji: '🇵🇼' },
    { pais: 'Chile',           valor: 42.4, emoji: '🇨🇱' },
    { pais: 'Australia',       valor: 41.6, emoji: '🇦🇺' },
    { pais: 'Reino Unido',     valor: 38.2, emoji: '🇬🇧' },
    { pais: 'Francia',         valor: 33.5, emoji: '🇫🇷' },
    { pais: 'México',          valor: 22.0, emoji: '🇲🇽' },
    { pais: 'EE.UU.',          valor: 26.0, emoji: '🇺🇸' },
    { pais: 'Brasil',          valor: 26.4, emoji: '🇧🇷' },
    { pais: 'Japón',           valor:  8.3, emoji: '🇯🇵' },
    { pais: 'India',           valor:  4.8, emoji: '🇮🇳' },
    { pais: 'China',           valor:  4.1, emoji: '🇨🇳' },
    { pais: 'Turquía',         valor:  1.3, emoji: '🇹🇷' },
];

/**
 * Se ordena una copia del array de mayor a menor porcentaje
 * para que el gráfico de barras muestre los líderes arriba.
 */
const sorted = [...paisesData].sort((a, b) => b.valor - a.valor);

/**
 * getBarColor(valor)
 * Retorna un color RGBA para el fondo de la barra según el nivel de progreso:
 *   - >= 30%  → cyan   (excelente, supera la meta ampliamente)
 *   - >= 10%  → azul   (meta alcanzada)
 *   - >= 5%   → ámbar  (progreso parcial, cerca de la meta)
 *   - < 5%    → rojo   (muy por debajo de la meta)
 *
 * @param {number} valor - Porcentaje de aguas protegidas del país
 * @returns {string} Color RGBA para el fondo de la barra
 */
function getBarColor(valor) {
    if (valor >= 30) return 'rgba(6, 182, 212, 0.85)';   // cyan-500
    if (valor >= 10) return 'rgba(59, 130, 246, 0.85)';  // blue-500
    if (valor >= 5)  return 'rgba(251, 191, 36, 0.85)';  // amber-400
    return 'rgba(239, 68, 68, 0.85)';                    // red-500
}

/**
 * getBarBorder(valor)
 * Retorna el color del borde de la barra (misma lógica que getBarColor
 * pero con opacidad completa para mayor definición visual).
 *
 * @param {number} valor - Porcentaje de aguas protegidas del país
 * @returns {string} Color RGBA para el borde de la barra
 */
function getBarBorder(valor) {
    if (valor >= 30) return 'rgba(6, 182, 212, 1)';
    if (valor >= 10) return 'rgba(59, 130, 246, 1)';
    if (valor >= 5)  return 'rgba(251, 191, 36, 1)';
    return 'rgba(239, 68, 68, 1)';
}

// =============================================================
// GRÁFICO 1: BARRAS HORIZONTALES — Comparativa entre países
// =============================================================
// Tipo: 'bar' con indexAxis: 'y' (barras horizontales)
// Muestra los 12 países ordenados de mayor a menor porcentaje.
// Incluye un plugin personalizado 'metaLine' que dibuja una línea
// punteada vertical roja en el valor 10% (meta del ODS 14).
// =============================================================
const ctxBar = document.getElementById('chartBarrasAMP').getContext('2d');
new Chart(ctxBar, {
    type: 'bar',
    data: {
        // Etiquetas del eje Y: bandera emoji + nombre del país
        labels: sorted.map(d => `${d.emoji} ${d.pais}`),
        datasets: [{
            label: '% de Aguas Protegidas',
            data: sorted.map(d => d.valor),
            // Colores dinámicos según el nivel de progreso de cada país
            backgroundColor: sorted.map(d => getBarColor(d.valor)),
            borderColor: sorted.map(d => getBarBorder(d.valor)),
            borderWidth: 2,
            borderRadius: 6,       // Esquinas redondeadas en las barras
            borderSkipped: false,   // Aplica borde en todos los lados
        }]
    },
    options: {
        indexAxis: 'y',             // Convierte las barras a orientación horizontal
        responsive: true,
        maintainAspectRatio: false,  // Permite que el gráfico use el alto del contenedor
        animation: {
            duration: 1500,
            easing: 'easeOutQuart',  // Animación suave de entrada
        },
        layout: { padding: { right: 20 } }, // Espacio para que no se corte la barra más larga
        scales: {
            x: {
                beginAtZero: true,
                max: 100,             // Escala de 0% a 100%
                grid: {
                    color: 'rgba(148, 163, 184, 0.15)', // Líneas de cuadrícula muy sutiles
                },
                ticks: {
                    callback: v => v + '%',              // Formato: "10%", "20%", etc.
                    color: '#64748b',
                    font: { family: 'Poppins', size: 12 },
                },
                title: {
                    display: true,
                    text: 'Porcentaje de aguas territoriales protegidas',
                    color: '#334155',
                    font: { family: 'Poppins', size: 13, weight: '600' },
                }
            },
            y: {
                grid: { display: false }, // Sin líneas horizontales para mayor limpieza
                ticks: {
                    color: '#1e3a5f',
                    font: { family: 'Poppins', size: 13, weight: '600' },
                }
            }
        },
        plugins: {
            legend: { display: false }, // Se oculta la leyenda (solo hay un dataset)
            tooltip: {
                // Tooltip personalizado al pasar el mouse sobre una barra
                backgroundColor: '#0f172a',
                titleFont: { family: 'Poppins', weight: '600' },
                bodyFont: { family: 'Poppins' },
                cornerRadius: 8,
                padding: 12,
                callbacks: {
                    label: ctx => ` ${ctx.parsed.x}% de aguas protegidas`,
                    // Muestra si el país alcanzó o no la meta del 10%
                    afterLabel: ctx => ctx.parsed.x >= 10 ? '✅ Meta ODS 14 alcanzada' : '⚠️ Aún por debajo de la meta (10%)',
                }
            },
            annotation: undefined,
        },
    },
    /**
     * PLUGIN PERSONALIZADO: metaLine
     * Dibuja una línea vertical punteada roja en el valor 10% del eje X,
     * representando la meta del ODS 14. Además, muestra un badge rojo
     * con texto blanco ("⬅ Meta ODS 14: 10%") para identificar la línea.
     *
     * Se ejecuta en el hook 'afterDraw', es decir, después de que
     * Chart.js termine de renderizar las barras, para que la línea
     * quede por encima de los elementos del gráfico.
     */
    plugins: [{
        id: 'metaLine',
        afterDraw(chart) {
            const xScale = chart.scales.x;
            const yScale = chart.scales.y;
            const ctx = chart.ctx;
            // Calcula la posición en píxeles del valor 10 en el eje X
            const xPos = xScale.getPixelForValue(10);

            ctx.save();

            // Dibujar la línea vertical punteada
            ctx.beginPath();
            ctx.setLineDash([6, 4]);                      // Patrón: 6px línea, 4px espacio
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';  // Rojo semi-transparente
            ctx.lineWidth = 2;
            ctx.moveTo(xPos, yScale.top);                 // Desde arriba del gráfico
            ctx.lineTo(xPos, yScale.bottom);              // Hasta abajo del gráfico
            ctx.stroke();

            // Dibujar el badge con el texto "Meta ODS 14: 10%"
            const label = '⬅ Meta ODS 14: 10%';
            ctx.font = '700 13px Poppins';
            ctx.textAlign = 'left';
            const textWidth = ctx.measureText(label).width;
            const badgeX = xPos + 8;           // 8px a la derecha de la línea
            const badgeY = yScale.top + 14;    // 14px debajo del borde superior
            const padX = 8, padY = 4;          // Padding interno del badge

            // Fondo redondeado del badge (rectángulo rojo)
            ctx.fillStyle = 'rgba(239, 68, 68, 0.92)';
            ctx.beginPath();
            const r = 6; // Radio de las esquinas del badge
            ctx.roundRect(badgeX - padX, badgeY - 12 - padY, textWidth + padX * 2, 18 + padY * 2, r);
            ctx.fill();

            // Texto blanco del badge
            ctx.fillStyle = '#ffffff';
            ctx.fillText(label, badgeX, badgeY);
            ctx.restore();
        }
    }]
});

// =============================================================
// GRÁFICO 2: DONUTS (GAUGE) — Progreso individual por país
// =============================================================
// Se crean 6 gráficos de tipo 'doughnut' que funcionan como
// indicadores de progreso (gauge). Cada uno muestra visualmente
// qué porcentaje de aguas ha protegido un país específico.
//
// El porcentaje se muestra como texto centrado dentro del anillo
// usando un plugin personalizado 'centerText'.
// =============================================================

/**
 * createDonut(canvasId, porcentaje, colorMain)
 * Función fábrica que crea un gráfico de dona (doughnut) en el canvas
 * indicado, mostrando el porcentaje como un anillo de progreso.
 *
 * @param {string} canvasId  - ID del elemento <canvas> donde se renderiza
 * @param {number} porcentaje - Porcentaje de aguas protegidas (0-100)
 * @param {string} colorMain  - Color RGBA del segmento de progreso
 *
 * Características:
 *   - cutout: 72% → anillo delgado estilo gauge
 *   - tooltip desactivado → la info ya está en el centro y debajo
 *   - Plugin 'centerText' → dibuja el porcentaje en el centro del anillo
 *   - Animación de rotación de 1.8 segundos con easing 'easeOutCirc'
 */
function createDonut(canvasId, porcentaje, colorMain) {
    const cap = Math.min(porcentaje, 100);                    // Limitar a 100% máximo
    const colorTrack = 'rgba(226, 232, 240, 0.6)';           // Gris claro para el espacio restante
    const ctx = document.getElementById(canvasId).getContext('2d');

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Protegido', 'Restante'],
            datasets: [{
                data: [cap, 100 - cap],                       // [protegido, restante]
                backgroundColor: [colorMain, colorTrack],     // Color del país vs gris
                borderWidth: 0,                               // Sin bordes entre segmentos
                borderRadius: 4,                              // Esquinas ligeramente redondeadas
            }]
        },
        options: {
            cutout: '72%',                // Grosor del anillo (72% hueco = anillo delgado)
            responsive: true,
            maintainAspectRatio: true,
            animation: {
                animateRotate: true,       // Animación de rotación al cargar
                duration: 1800,            // 1.8 segundos
                easing: 'easeOutCirc',     // Desaceleración suave
            },
            plugins: {
                legend: { display: false },    // Sin leyenda (no es necesaria)
                tooltip: { enabled: false },   // Sin tooltip (la info ya se muestra en texto)
            },
        },
        /**
         * PLUGIN PERSONALIZADO: centerText
         * Dibuja el porcentaje como texto en el centro exacto del donut.
         * El tamaño de fuente se calcula dinámicamente según el tamaño
         * del canvas para mantener la proporción en responsive.
         */
        plugins: [{
            id: 'centerText',
            afterDraw(chart) {
                const { width, height, ctx } = chart;
                ctx.save();
                // Tamaño de fuente proporcional al canvas (responsive)
                const fontSize = Math.min(width, height) / 4.5;
                ctx.font = `700 ${fontSize}px Poppins`;
                ctx.fillStyle = '#1e3a5f';           // Azul oscuro
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(`${porcentaje}%`, width / 2, height / 2);
                ctx.restore();
            }
        }]
    });
}

// Instanciar los 6 gráficos de dona, uno por cada país destacado.
// Cada llamada recibe: (id del canvas, porcentaje, color del segmento)
createDonut('donutPalau',     83.3, 'rgba(6, 182, 212, 0.9)');    // Palaos    → cyan
createDonut('donutChile',     42.4, 'rgba(59, 130, 246, 0.9)');   // Chile     → blue
createDonut('donutAustralia', 41.6, 'rgba(20, 184, 166, 0.9)');   // Australia → teal
createDonut('donutMexico',    22.0, 'rgba(99, 102, 241, 0.9)');   // México    → indigo
createDonut('donutChina',      4.1, 'rgba(251, 191, 36, 0.9)');   // China     → amber
createDonut('donutTurquia',    1.3, 'rgba(239, 68, 68, 0.9)');    // Turquía   → red

// =============================================================
// SECCIÓN INTERACTIVA: COMUNIDAD Y ENCUESTA
// =============================================================

// Datos iniciales por defecto para el muro
const defaultMessages = [
    {
        id: "msg-1",
        author: "Sofía Martínez",
        category: "compromiso",
        avatar: "turtle",
        text: "Me comprometo a reducir el uso de botellas plásticas y llevar siempre mi bolsa de tela. ¡El cambio empieza por las pequeñas acciones de cada uno de nosotros! 🐢💙",
        likes: 24,
        date: new Date(Date.now() - 1000 * 60 * 45).toISOString() // Hace 45 mins
    },
    {
        id: "msg-2",
        author: "Carlos Ruiz",
        category: "idea",
        avatar: "fish",
        text: "¿Qué tal si organizamos una jornada voluntaria de limpieza de playas y ríos locales en nuestra ciudad este fin de semana? Yo me ofrezco a coordinar las bolsas biodegradables y guantes. 🐠🧹",
        likes: 15,
        date: new Date(Date.now() - 1000 * 60 * 180).toISOString() // Hace 3 horas
    },
    {
        id: "msg-3",
        author: "Dra. Elena Ramos",
        category: "debate",
        avatar: "shield",
        text: "La acidificación del océano no es tan visible como la contaminación por plásticos, pero es devastadora. Debemos presionar para reducir las emisiones de carbono globales. Es el verdadero enemigo invisible. 🌡️⚠️",
        likes: 18,
        date: new Date(Date.now() - 1000 * 60 * 600).toISOString() // Hace 10 horas
    }
];

// Datos iniciales por defecto para la encuesta
const defaultVotes = [124, 78, 93, 49]; // Total: 344 votos

// --- Gestión de Comentarios y Muro ---
const commentForm = document.getElementById('commentForm');
const authorInput = document.getElementById('authorName');
const categorySelect = document.getElementById('messageCategory');
const messageTextarea = document.getElementById('messageText');
const messagesList = document.getElementById('messagesList');
const filterButtons = document.querySelectorAll('.filter-btn');
const avatarButtons = document.querySelectorAll('.avatar-opt');

let selectedAvatar = 'fish';
let messages = JSON.parse(localStorage.getItem('ods14_messages')) || defaultMessages;
if (!localStorage.getItem('ods14_messages')) {
    localStorage.setItem('ods14_messages', JSON.stringify(messages));
}

let likedMessages = JSON.parse(localStorage.getItem('ods14_liked_messages')) || [];

function saveMessages() {
    localStorage.setItem('ods14_messages', JSON.stringify(messages));
}

// Cambiar avatar activo en el formulario
avatarButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        avatarButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedAvatar = btn.getAttribute('data-avatar');
    });
});

// Función para escapar HTML contra ataques XSS
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// Convertidor de fecha a formato amigable relativo
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Hace unos momentos';
    if (diffMins < 60) return `Hace ${diffMins} ${diffMins === 1 ? 'minuto' : 'minutos'}`;
    if (diffHours < 24) return `Hace ${diffHours} ${diffHours === 1 ? 'hora' : 'horas'}`;
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return `Hace ${diffDays} días`;
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

function getAvatarIcon(avatar) {
    switch (avatar) {
        case 'turtle':
            return '<i data-lucide="turtle" class="w-6 h-6 text-teal-600 animate-pulse"></i>';
        case 'anchor':
            return '<i data-lucide="anchor" class="w-6 h-6 text-blue-600"></i>';
        case 'shield':
            return '<i data-lucide="shield" class="w-6 h-6 text-indigo-600"></i>';
        case 'fish':
        default:
            return '<i data-lucide="fish" class="w-6 h-6 text-cyan-600"></i>';
    }
}

function categoryClass(category) {
    switch(category) {
        case 'compromiso': return 'bg-cyan-50 text-cyan-700 border border-cyan-100';
        case 'pregunta': return 'bg-amber-50 text-amber-700 border border-amber-100';
        case 'idea': return 'bg-teal-50 text-teal-700 border border-teal-100';
        case 'debate': return 'bg-indigo-50 text-indigo-700 border border-indigo-100';
        default: return 'bg-slate-50 text-slate-700 border border-slate-100';
    }
}

function categoryText(category) {
    switch(category) {
        case 'compromiso': return '🌊 Compromiso';
        case 'pregunta': return '❓ Pregunta';
        case 'idea': return '💡 Idea';
        case 'debate': return '🗣️ Debate';
        default: return category;
    }
}

let currentFilter = 'all';

function renderMessages() {
    if (!messagesList) return;
    
    // Ordenar por fecha de más reciente a más antiguo
    const sortedMessages = [...messages].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Filtrar por categoría
    const filteredMessages = sortedMessages.filter(msg => {
        if (currentFilter === 'all') return true;
        return msg.category === currentFilter;
    });

    if (filteredMessages.length === 0) {
        messagesList.innerHTML = `
            <div class="text-center py-10 bg-slate-50 rounded-2xl border border-slate-100 animate-fade-in">
                <i data-lucide="inbox" class="w-12 h-12 text-slate-300 mx-auto mb-3"></i>
                <p class="text-slate-500 text-sm">No hay mensajes en esta categoría. ¡Comparte el tuyo primero!</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    messagesList.innerHTML = filteredMessages.map(msg => {
        const liked = likedMessages.includes(msg.id);
        return `
            <div class="bg-white rounded-2xl shadow-sm p-5 border border-slate-100 hover:border-blue-100 transition-all flex gap-4 animate-fade-in" data-id="${msg.id}">
                <div class="w-12 h-12 rounded-xl flex items-center justify-center bg-slate-50 flex-shrink-0 border border-slate-100 shadow-inner">
                    ${getAvatarIcon(msg.avatar)}
                </div>
                <div class="flex-grow space-y-2">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2">
                            <span class="font-bold text-slate-800 text-sm">${escapeHTML(msg.author)}</span>
                            <span class="text-xs text-slate-400 font-medium">${formatDate(msg.date)}</span>
                        </div>
                        <span class="text-[10px] md:text-xs font-semibold px-2.5 py-1 rounded-full ${categoryClass(msg.category)}">
                            ${categoryText(msg.category)}
                        </span>
                    </div>
                    <p class="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">${escapeHTML(msg.text)}</p>
                    <div class="flex items-center justify-between pt-2 border-t border-slate-50">
                        <button onclick="toggleLike('${msg.id}')" class="like-btn flex items-center gap-1.5 text-xs font-bold transition-all ${liked ? 'text-red-500 hover:text-red-600' : 'text-slate-400 hover:text-slate-600'}">
                            <i data-lucide="heart" class="w-4 h-4 ${liked ? 'fill-red-500' : ''}"></i>
                            <span>${msg.likes}</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    lucide.createIcons();
}

// Exponer la función toggleLike de forma global
window.toggleLike = function(msgId) {
    const msgIndex = messages.findIndex(m => m.id === msgId);
    if (msgIndex === -1) return;

    if (likedMessages.includes(msgId)) {
        // Quitar Like
        messages[msgIndex].likes = Math.max(0, messages[msgIndex].likes - 1);
        likedMessages = likedMessages.filter(id => id !== msgId);
    } else {
        // Dar Like
        messages[msgIndex].likes += 1;
        likedMessages.push(msgId);
    }

    localStorage.setItem('ods14_liked_messages', JSON.stringify(likedMessages));
    saveMessages();
    renderMessages();
};

// Envío del comentario
if (commentForm) {
    commentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const author = authorInput.value.trim();
        const category = categorySelect.value;
        const text = messageTextarea.value.trim();
        
        if (!author || !text) return;
        
        const newMessage = {
            id: 'msg-' + Date.now(),
            author: author,
            category: category,
            avatar: selectedAvatar,
            text: text,
            likes: 0,
            date: new Date().toISOString()
        };
        
        messages.push(newMessage);
        saveMessages();
        
        // Limpiar el texto (pero mantener nombre para facilidad)
        messageTextarea.value = '';
        
        // Regresar el filtro a "Todos" para ver el nuevo mensaje arriba
        currentFilter = 'all';
        filterButtons.forEach(b => {
            b.classList.remove('active', 'bg-cyan-600', 'text-white');
            b.classList.add('bg-white', 'text-slate-600', 'border', 'border-slate-200');
        });
        const allBtn = Array.from(filterButtons).find(b => b.getAttribute('data-filter') === 'all');
        if (allBtn) {
            allBtn.classList.add('active', 'bg-cyan-600', 'text-white');
            allBtn.classList.remove('bg-white', 'text-slate-600', 'border', 'border-slate-200');
        }

        renderMessages();
        
        if (messagesList) {
            messagesList.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
}

// Filtros de categoría
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => {
            b.classList.remove('active', 'bg-cyan-600', 'text-white');
            b.classList.add('bg-white', 'text-slate-600', 'border', 'border-slate-200');
        });
        
        btn.classList.add('active', 'bg-cyan-600', 'text-white');
        btn.classList.remove('bg-white', 'text-slate-600', 'border', 'border-slate-200');
        
        currentFilter = btn.getAttribute('data-filter');
        renderMessages();
    });
});


// --- Gestión de la Encuesta Comunitaria ---
const pollForm = document.getElementById('pollForm');
const pollResults = document.getElementById('pollResults');
const pollTotalVotesElem = document.getElementById('pollTotalVotes');
const changeVoteBtn = document.getElementById('changeVoteBtn');

let pollVotes = JSON.parse(localStorage.getItem('ods14_poll_votes')) || [...defaultVotes];
let userVotedOption = localStorage.getItem('ods14_user_voted_option'); // Guarda el índice como string, o null

if (!localStorage.getItem('ods14_poll_votes')) {
    localStorage.setItem('ods14_poll_votes', JSON.stringify(pollVotes));
}

function savePoll() {
    localStorage.setItem('ods14_poll_votes', JSON.stringify(pollVotes));
}

function renderPoll() {
    if (!pollForm || !pollResults) return;

    if (userVotedOption !== null) {
        pollForm.classList.add('hidden');
        pollResults.classList.remove('hidden');

        const totalVotes = pollVotes.reduce((a, b) => a + b, 0);
        pollTotalVotesElem.textContent = totalVotes;

        for (let i = 0; i < 4; i++) {
            const pct = totalVotes > 0 ? Math.round((pollVotes[i] / totalVotes) * 100) : 0;
            
            const pctText = document.getElementById(`pctOpt${i}`);
            const bar = document.getElementById(`barOpt${i}`);
            
            if (pctText) {
                if (parseInt(userVotedOption) === i) {
                    pctText.innerHTML = `${pct}% <span class="text-[9px] text-cyan-600 font-bold bg-cyan-50 px-1.5 py-0.5 rounded-md border border-cyan-100 ml-1">Tu voto</span>`;
                } else {
                    pctText.textContent = `${pct}%`;
                }
            }
            if (bar) {
                // Pequeño retardo para forzar la transición visual
                setTimeout(() => {
                    bar.style.width = `${pct}%`;
                }, 80);
            }
        }
    } else {
        pollForm.classList.remove('hidden');
        pollResults.classList.add('hidden');
        
        const radios = pollForm.querySelectorAll('input[name="pollOption"]');
        radios.forEach(r => r.checked = false);
    }
}

if (pollForm) {
    pollForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const selected = pollForm.querySelector('input[name="pollOption"]:checked');
        if (!selected) return;

        const val = parseInt(selected.value);
        pollVotes[val] += 1;
        userVotedOption = val.toString();

        localStorage.setItem('ods14_user_voted_option', userVotedOption);
        savePoll();
        renderPoll();
    });
}

if (changeVoteBtn) {
    changeVoteBtn.addEventListener('click', () => {
        if (userVotedOption !== null) {
            const val = parseInt(userVotedOption);
            pollVotes[val] = Math.max(0, pollVotes[val] - 1);
            userVotedOption = null;

            localStorage.removeItem('ods14_user_voted_option');
            savePoll();
            
            // Restablecer el ancho de las barras para que se animen desde cero de nuevo
            for (let i = 0; i < 4; i++) {
                const bar = document.getElementById(`barOpt${i}`);
                if (bar) bar.style.width = '0%';
            }

            renderPoll();
        }
    });
}
// --- Inicialización Inicial ---
renderMessages();
renderPoll();

// =============================================================
// SECCIÓN: ARTÍCULO DE CONTAMINACIÓN DE LOS OCÉANOS
// =============================================================

const pollutionData = {
    plasticos: {
        title: "Plásticos y Microplásticos",
        text: "Más de 12 millones de toneladas de plástico entran al océano cada año, equivalentes a vaciar un camión de basura por minuto. Bajo la acción de la radiación solar y el oleaje, estos materiales no se biodegradan, sino que se fragmentan en microplásticos menores a 5mm. Estas partículas invisibles son ingeridas por peces, moluscos y aves marinas, absorbiendo toxinas químicas que luego ingresan directamente a la cadena alimentaria humana.",
        image: "articulo_plasticos.jpg",
        statNumber: "8M",
        statLabel: "Fragmentos de plástico ingresan a los océanos cada día, asfixiando la vida marina.",
        icon: "trash-2"
    },
    quimicos: {
        title: "Contaminación Química y Zonas Muertas",
        text: "Los fertilizantes agrícolas cargados de nitrógeno y fósforo, junto con las aguas residuales sin tratar de las industrias, acaban en el mar. Esto produce una eutrofización: un crecimiento descontrolado de algas que consumen todo el oxígeno disuelto en el agua. El resultado son las 'zonas muertas', desiertos biológicos donde ningún pez o planta puede sobrevivir. Actualmente existen más de 500 de estas zonas en todo el planeta.",
        image: "articulo_quimicos.jpg",
        statNumber: "500+",
        statLabel: "Zonas de hipoxia (muertas) identificadas a nivel global, afectando miles de ecosistemas.",
        icon: "flask-conical"
    },
    acidificacion: {
        title: "Acidificación y Calentamiento Global",
        text: "Al absorber aproximadamente el 30% del dióxido de carbono (CO2) que los humanos liberamos a la atmósfera, el pH del océano disminuye, volviéndose más ácido. Esta acidificación debilita la capacidad de organismos como corales, almejas y erizos para construir sus conchas y esqueletos. Si a esto le sumamos el aumento de la temperatura del agua por el cambio climático, obtenemos blanqueamientos masivos de corales, amenazando el refugio de una cuarta parte de todas las especies del océano.",
        image: "articulo_acidificacion.jpg",
        statNumber: "30%",
        statLabel: "Aumento en la acidez de la superficie del océano desde el inicio de la era industrial.",
        icon: "thermometer"
    }
};

function initPollutionArticle() {
    const tabs = document.querySelectorAll('.pollution-tab');
    const contentTitle = document.getElementById('pollution-title');
    const contentText = document.getElementById('pollution-text');
    const contentImage = document.getElementById('pollution-image');
    const statNum = document.getElementById('pollution-stat-num');
    const statLabel = document.getElementById('pollution-stat-label');
    const statIconWrapper = document.getElementById('pollution-stat-icon-wrapper');
    const statCard = document.getElementById('pollution-stat-card');

    if (!tabs.length) return;

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const key = tab.getAttribute('data-tab');
            const data = pollutionData[key];
            if (!data) return;

            // Desactivar todas las pestañas
            tabs.forEach(t => {
                t.classList.remove('active', 'bg-blue-900', 'text-white', 'border-blue-900');
                t.classList.add('bg-white', 'text-slate-600', 'border-slate-200');
            });

            // Activar pestaña cliqueada
            tab.classList.add('active', 'bg-blue-900', 'text-white', 'border-blue-900');
            tab.classList.remove('bg-white', 'text-slate-600', 'border-slate-200');

            // Actualizar contenido con una transición suave (efecto fade-in rápido)
            const elementsToAnimate = [contentTitle, contentText, contentImage, statCard];
            elementsToAnimate.forEach(el => {
                if (el) {
                    el.classList.remove('animate-fade-in');
                    // Forzar reflujo
                    void el.offsetWidth;
                    el.classList.add('animate-fade-in');
                }
            });

            // Actualizar textos e imágenes
            if (contentTitle) contentTitle.textContent = data.title;
            if (contentText) contentText.textContent = data.text;
            if (contentImage) {
                contentImage.src = data.image;
                contentImage.alt = data.title;
            }
            if (statNum) statNum.textContent = data.statNumber;
            if (statLabel) statLabel.textContent = data.statLabel;

            // Cambiar icono de Lucide recreando el elemento i
            if (statIconWrapper) {
                let colorClass = 'text-cyan-600';
                if (key === 'quimicos') {
                    colorClass = 'text-teal-600';
                } else if (key === 'acidificacion') {
                    colorClass = 'text-indigo-600';
                }
                statIconWrapper.innerHTML = `<i data-lucide="${data.icon}" class="w-10 h-10 ${colorClass} transition-colors duration-300"></i>`;
            }
            
            // Cambiar el color de la tarjeta según la sección
            if (statCard) {
                statCard.className = `p-6 rounded-2xl shadow-md border animate-fade-in flex flex-col justify-center items-center text-center h-full transition-all duration-300`;
                if (key === 'plasticos') {
                    statCard.classList.add('bg-cyan-50', 'border-cyan-100', 'text-cyan-900');
                } else if (key === 'quimicos') {
                    statCard.classList.add('bg-teal-50', 'border-teal-100', 'text-teal-900');
                } else if (key === 'acidificacion') {
                    statCard.classList.add('bg-indigo-50', 'border-indigo-100', 'text-indigo-900');
                }
            }

            // Volver a renderizar los iconos de Lucide
            lucide.createIcons();
        });
    });
}

initPollutionArticle();
