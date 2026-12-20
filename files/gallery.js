// ==========================================
// НАСТРОЙКИ
// ==========================================
const LIST_FILE = 'картины.txt';   // файл со списком картин (по одному имени в строке)
const IMAGES_DIR = '';             // папка с картинками, если они не рядом: например 'paintings/'

const track = document.getElementById('track');

// ==========================================
// ЗАГРУЗКА СПИСКА
// ==========================================
async function loadList() {
    try {
        const response = await fetch(encodeURI(LIST_FILE), { cache: 'no-cache' });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const text = await response.text();
        const names = text
            .replace(/^\uFEFF/, '')           // BOM
            .split(/\r?\n/)
            .map(s => s.trim())
            .filter(Boolean);
        if (!names.length) throw new Error('Список пуст');
        return names;
    } catch (e) {
        console.warn('Список картин не загружен:', e);
        return null;
    }
}

// ==========================================
// СБОРКА ЯЧЕЙКИ
// ==========================================
function makeSlot() {
    const slot = document.createElement('div');
    slot.className = 'slot';

    const lamp = document.createElement('div');
    lamp.className = 'lamp';

    const light = document.createElement('div');
    light.className = 'light';

    const frame = document.createElement('div');
    frame.className = 'frame';

    slot.append(light, lamp, frame);
    return { slot, frame };
}

function showPlaceholder(frame, label) {
    frame.style.aspectRatio = '1 / 1';        // серый квадрат
    frame.innerHTML = '';
    const ph = document.createElement('div');
    ph.className = 'placeholder';
    ph.textContent = label;
    frame.appendChild(ph);
}

function addPainting(name) {
    const { slot, frame } = makeSlot();
    track.appendChild(slot);

    // Пока грузится — квадрат, чтобы раскладка не прыгала
    frame.style.aspectRatio = '1 / 1';

    const src = IMAGES_DIR + name;
    const probe = new Image();

    probe.onload = () => {
        // Берём только разрешение: ширина рамы фиксирована (CSS), высота подгоняется
        frame.style.aspectRatio = `${probe.naturalWidth} / ${probe.naturalHeight}`;
        frame.innerHTML = '';
        probe.alt = name;
        frame.appendChild(probe);
    };
    probe.onerror = () => showPlaceholder(frame, name);
    probe.src = encodeURI(src);
}

// ==========================================
// СТАРТ
// ==========================================
(async function init() {
    const names = await loadList();

    if (!names) {
        // Нет файла со списком — серый квадрат с названием файла
        const { slot, frame } = makeSlot();
        track.appendChild(slot);
        showPlaceholder(frame, LIST_FILE);
        return;
    }

    names.forEach(addPainting);
})();
