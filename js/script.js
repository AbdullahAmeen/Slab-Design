const slabForm = document.getElementById('slabForm');
const slabCanvas = document.getElementById('slabCanvas');
const ctx = slabCanvas.getContext('2d');
const summaryType = document.getElementById('summaryType');
const summaryDimensions = document.getElementById('summaryDimensions');
const summaryThickness = document.getElementById('summaryThickness');
const summaryCover = document.getElementById('summaryCover');
const summaryTop = document.getElementById('summaryTop');
const summaryBottom = document.getElementById('summaryBottom');
const summaryDepth = document.getElementById('summaryDepth');
const summarySteel = document.getElementById('summarySteel');
const summaryVolume = document.getElementById('summaryVolume');
const summaryWeight = document.getElementById('summaryWeight');
const designButton = document.getElementById('designButton');
const resetButton = document.getElementById('resetButton');

const inputs = {
    length: document.getElementById('length'),
    width: document.getElementById('width'),
    thickness: document.getElementById('thickness'),
    cover: document.getElementById('cover'),
    topDiameter: document.getElementById('topDiameter'),
    bottomDiameter: document.getElementById('bottomDiameter'),
    topSpacing: document.getElementById('topSpacing'),
    bottomSpacing: document.getElementById('bottomSpacing'),
    notes: document.getElementById('notes'),
};

const TOP_BAR_COLOR = '#f59e0b';
const BOTTOM_BAR_COLOR = '#ef4444';

function parseInput(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : fallback;
}

function getDesignValues() {
    const lengthM = parseInput(inputs.length.value, 5);
    const widthM = parseInput(inputs.width.value, 3);
    const length = lengthM * 1000;
    const width = widthM * 1000;
    const ratio = length / width;
    const slabType = ratio > 2 ? 'one-way' : 'two-way';
    return {
        slabType,
        length,
        width,
        lengthM,
        widthM,
        thickness: parseInput(inputs.thickness.value, 180),
        cover: parseInput(inputs.cover.value, 25),
        topDiameter: parseInput(inputs.topDiameter.value, 16),
        bottomDiameter: parseInput(inputs.bottomDiameter.value, 16),
        topSpacing: parseInput(inputs.topSpacing.value, 150),
        bottomSpacing: parseInput(inputs.bottomSpacing.value, 150),
    };
}

function calculateSteelArea(diameter, spacing) {
    const area = Math.PI * Math.pow(diameter / 2, 2);
    return ((area / spacing) * 1000).toFixed(0);
}

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function renderSummary(values) {
    const effectiveDepth = values.thickness > 0 ? Math.max(values.thickness - values.cover - values.bottomDiameter / 2 - 10, 100) : 0;
    const steelArea = values.bottomDiameter > 0 && values.bottomSpacing > 0 ? calculateSteelArea(values.bottomDiameter, values.bottomSpacing) : 0;
    const volume = values.length > 0 && values.width > 0 && values.thickness > 0 ? (values.length * values.width * values.thickness / 1e9).toFixed(3) : 0;
    const steelWeight = steelArea > 0 && values.length > 0 ? (steelArea * values.length / 1e6 * 7.85).toFixed(1) : 0;

    summaryType.textContent = values.slabType ? (values.slabType === 'one-way' ? 'One-way slab' : 'Two-way slab') : '--';
    summaryDimensions.textContent = values.lengthM > 0 && values.widthM > 0 ? `${values.lengthM} m × ${values.widthM} m` : '--';
    summaryThickness.textContent = values.thickness > 0 ? `${values.thickness} mm` : '--';
    summaryCover.textContent = values.cover > 0 ? `${values.cover} mm` : '--';
    // compute bar counts using effective spacing (account for clear cover and bar diameters)
    let topCountText = '--';
    let bottomCountText = '--';
    if (values.topSpacing > 0 && values.topDiameter > 0) {
        const firstOffsetTop = values.cover + values.topDiameter / 2;
        const availableTopX = Math.max(0, values.length - 2 * firstOffsetTop);
        const availableTopY = Math.max(0, values.width - 2 * firstOffsetTop);
        if (values.slabType === 'one-way') {
            const topCount = Math.max(2, Math.floor(availableTopX / values.topSpacing) + 1);
            topCountText = `${values.topDiameter} mm @ ${values.topSpacing} mm — ${topCount} bars`;
        } else {
            const topX = Math.max(1, Math.floor(availableTopX / values.topSpacing) + 1);
            const topY = Math.max(1, Math.floor(availableTopY / values.topSpacing) + 1);
            topCountText = `${values.topDiameter} mm @ ${values.topSpacing} mm — ${topX} × ${topY}`;
        }
    }
    if (values.bottomSpacing > 0 && values.bottomDiameter > 0) {
        const firstOffsetBot = values.cover + values.bottomDiameter / 2;
        const availableBotX = Math.max(0, values.length - 2 * firstOffsetBot);
        const availableBotY = Math.max(0, values.width - 2 * firstOffsetBot);
        if (values.slabType === 'one-way') {
            const bottomCount = Math.max(2, Math.floor(availableBotY / values.bottomSpacing) + 1);
            bottomCountText = `${values.bottomDiameter} mm @ ${values.bottomSpacing} mm — ${bottomCount} bars`;
        } else {
            const bottomX = Math.max(1, Math.floor(availableBotX / values.bottomSpacing) + 1);
            const bottomY = Math.max(1, Math.floor(availableBotY / values.bottomSpacing) + 1);
            bottomCountText = `${values.bottomDiameter} mm @ ${values.bottomSpacing} mm — ${bottomX} × ${bottomY}`;
        }
    }

    summaryTop.textContent = topCountText;
    summaryBottom.textContent = bottomCountText;
    summaryDepth.textContent = effectiveDepth > 0 ? `${effectiveDepth} mm` : '--';
    summarySteel.textContent = steelArea > 0 ? `${steelArea} mm²/m` : '--';
    summaryVolume.textContent = volume > 0 ? `${volume} m³` : '--';
    summaryWeight.textContent = steelWeight > 0 ? `${steelWeight} kg` : '--';
}

function drawGuideLine(fromX, fromY, toX, toY, label) {
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();
    ctx.restore();
    if (label) {
        ctx.save();
        ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
        ctx.font = '14px Inter, system-ui, sans-serif';
        ctx.fillText(label, (fromX + toX) / 2 + 8, (fromY + toY) / 2 - 8);
        ctx.restore();
    }
}

function drawSlab(values) {
    const padding = 90;
    const planWidth = slabCanvas.width - padding * 2;
    const planHeight = slabCanvas.height - padding * 2 - 80;
    const slabAspect = values.length / values.width;
    let drawWidth = planWidth;
    let drawHeight = planHeight;

    if (slabAspect > 1.7) {
        drawHeight = Math.min(planHeight, planWidth / slabAspect);
    } else if (slabAspect < 0.6) {
        drawWidth = Math.min(planWidth, planHeight * slabAspect);
    }

    const originX = (slabCanvas.width - drawWidth) / 2;
    const originY = padding;
    const scale = drawWidth / values.length;

    ctx.clearRect(0, 0, slabCanvas.width, slabCanvas.height);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, slabCanvas.width, slabCanvas.height);

    ctx.save();
    ctx.fillStyle = 'rgba(8, 20, 43, 0.75)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(56, 189, 248, 0.12)';
    ctx.shadowBlur = 20;
    ctx.fillRect(originX - 10, originY - 10, drawWidth + 20, drawHeight + 20);
    ctx.strokeRect(originX, originY, drawWidth, drawHeight);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    ctx.fillText('Slab Plan View', originX, originY - 24);
    ctx.restore();

    const xBars = Math.max(2, Math.floor(values.width / values.bottomSpacing) + 1);
    const yBars = Math.max(2, Math.floor(values.length / values.topSpacing) + 1);

    ctx.save();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = BOTTOM_BAR_COLOR;
    for (let i = 0; i < xBars; i += 1) {
        const x = originX + (i * values.bottomSpacing * scale);
        if (x > originX + drawWidth) break;
        ctx.beginPath();
        ctx.moveTo(x, originY + 8);
        ctx.lineTo(x, originY + drawHeight - 8);
        ctx.stroke();
    }
    ctx.strokeStyle = TOP_BAR_COLOR;
    ctx.lineWidth = 1.8;
    for (let j = 0; j < yBars; j += 1) {
        const y = originY + (j * values.topSpacing * scale);
        if (y > originY + drawHeight) break;
        ctx.beginPath();
        ctx.moveTo(originX + 8, y);
        ctx.lineTo(originX + drawWidth - 8, y);
        ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 6]);
    drawGuideLine(originX, originY + drawHeight + 15, originX + drawWidth, originY + drawHeight + 15, `${values.lengthM} m`);
    drawGuideLine(originX + drawWidth + 15, originY, originX + drawWidth + 15, originY + drawHeight, `${values.widthM} m`);
    ctx.restore();

    const legendX = originX + 20;
    const legendY = originY + drawHeight + 60;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 2;
    ctx.fillRect(legendX - 10, legendY - 18, 180, 56);
    ctx.strokeRect(legendX - 10, legendY - 18, 180, 56);
    ctx.fillStyle = TOP_BAR_COLOR;
    ctx.fillRect(legendX, legendY - 8, 12, 12);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
    ctx.font = '12px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Top bars', legendX + 18, legendY);
    ctx.fillStyle = BOTTOM_BAR_COLOR;
    ctx.fillRect(legendX, legendY + 18, 12, 12);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
    ctx.fillText('Bottom bars', legendX + 18, legendY + 26);
    ctx.restore();
}

let currentDesignValues = null;

function syncDesign() {
    const values = getDesignValues();
    currentDesignValues = values;
    renderSummary(values);
    drawSlab(values);
}

designButton.addEventListener('click', syncDesign);
resetButton.addEventListener('click', () => {
    currentDesignValues = null;
    inputs.length.value = '';
    inputs.width.value = '';
    inputs.thickness.value = '';
    inputs.cover.value = '';
    inputs.topDiameter.value = '';
    inputs.bottomDiameter.value = '';
    inputs.topSpacing.value = '';
    inputs.bottomSpacing.value = '';
    inputs.notes.value = '';
    ctx.clearRect(0, 0, slabCanvas.width, slabCanvas.height);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, slabCanvas.width, slabCanvas.height);
    renderSummary({slabType: '', lengthM: 0, widthM: 0, thickness: 0, cover: 0, topDiameter: 0, bottomDiameter: 0, topSpacing: 0, bottomSpacing: 0});
});

window.addEventListener('load', () => {
    ctx.clearRect(0, 0, slabCanvas.width, slabCanvas.height);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, slabCanvas.width, slabCanvas.height);
    renderSummary({slabType: '', lengthM: 0, widthM: 0, thickness: 0, cover: 0, topDiameter: 0, bottomDiameter: 0, topSpacing: 0, bottomSpacing: 0});
});
window.addEventListener('resize', () => {
    const ratio = window.devicePixelRatio || 1;
    const width = slabCanvas.clientWidth * ratio;
    const height = slabCanvas.clientHeight * ratio;
    slabCanvas.width = width;
    slabCanvas.height = height;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, slabCanvas.width, slabCanvas.height);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, slabCanvas.width, slabCanvas.height);
    if (currentDesignValues) {
        drawSlab(currentDesignValues);
    }
});

const initialRatio = window.devicePixelRatio || 1;
slabCanvas.width = slabCanvas.clientWidth * initialRatio;
slabCanvas.height = slabCanvas.clientHeight * initialRatio;
ctx.setTransform(initialRatio, 0, 0, initialRatio, 0, 0);
