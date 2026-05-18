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

function getSlabType(lengthM, widthM) {
    const longerSpan = Math.max(lengthM, widthM);
    const shorterSpan = Math.min(lengthM, widthM);
    return shorterSpan > 0 && longerSpan / shorterSpan > 2 ? 'one-way' : 'two-way';
}

function getDesignValues() {
    const lengthM = parseInput(inputs.length.value, 5);
    const widthM = parseInput(inputs.width.value, 3);
    const length = lengthM * 1000;
    const width = widthM * 1000;
    const slabType = getSlabType(lengthM, widthM);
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
    const isLengthLonger = values.length >= values.width;
    if (values.topSpacing > 0 && values.topDiameter > 0) {
        const firstOffsetTop = values.cover + values.topDiameter / 2;
        const availableTopX = Math.max(0, values.length - 2 * firstOffsetTop);
        const availableTopY = Math.max(0, values.width - 2 * firstOffsetTop);
        if (values.slabType === 'one-way') {
            const shortSpan = isLengthLonger ? availableTopY : availableTopX;
            const topCount = Math.max(2, Math.floor(shortSpan / values.topSpacing) + 1);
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
            const longSpan = isLengthLonger ? availableBotX : availableBotY;
            const bottomCount = Math.max(2, Math.floor(longSpan / values.bottomSpacing) + 1);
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

function drawGuideLine(fromX, fromY, toX, toY, label, labelOffsetX = 8, labelOffsetY = -8) {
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
        ctx.textBaseline = 'middle';
        ctx.fillText(label, (fromX + toX) / 2 + labelOffsetX, (fromY + toY) / 2 + labelOffsetY);
        ctx.restore();
    }
}

function drawSlab(values) {
    // responsive padding: smaller on narrow viewports
    const dispWidth = slabCanvas.clientWidth;
    const dispHeight = slabCanvas.clientHeight;
    const padding = Math.max(12, Math.floor(dispWidth * 0.06));
    const planWidth = Math.max(40, dispWidth - padding * 2);
    const planHeight = Math.max(40, dispHeight - padding * 2 - 80);
    const slabAspect = values.length / values.width;
    let drawWidth = planWidth;
    let drawHeight = planHeight;

    if (slabAspect > 1.7) {
        drawHeight = Math.min(planHeight, planWidth / slabAspect);
    } else if (slabAspect < 0.6) {
        drawWidth = Math.min(planWidth, planHeight * slabAspect);
    }

    const originX = Math.round((dispWidth - drawWidth) / 2);
    // center vertically inside the canvas area for better mobile layout
    const originY = Math.round((dispHeight - drawHeight) / 2);
    const scale = drawWidth / values.length;

    ctx.clearRect(0, 0, dispWidth, dispHeight);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, dispWidth, dispHeight);

    ctx.save();
    ctx.fillStyle = 'rgba(8, 20, 43, 0.75)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
    ctx.lineWidth = 2;
    ctx.fillRect(originX - 10, originY - 10, drawWidth + 20, drawHeight + 20);
    ctx.strokeRect(originX, originY, drawWidth, drawHeight);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    ctx.fillText('Slab Plan View', originX, originY - 34);
    ctx.restore();

    const isOneWay = values.slabType === 'one-way';
    const isLengthLonger = values.length >= values.width;

    ctx.save();
    ctx.lineWidth = 0.8;
    if (isOneWay) {
        if (isLengthLonger) {
            // bottom bars are parallel to the short width direction (vertical lines)
            ctx.strokeStyle = BOTTOM_BAR_COLOR;
            const bottomStep = values.bottomSpacing * scale;
            for (let i = 0; ; i += 1) {
                const x = originX + i * bottomStep;
                if (x > originX + drawWidth - 8) break;
                ctx.beginPath();
                ctx.moveTo(x, originY + 8);
                ctx.lineTo(x, originY + drawHeight - 8);
                ctx.stroke();
            }

            // top bars are distribution bars parallel to the long length direction (horizontal lines)
            ctx.strokeStyle = TOP_BAR_COLOR;
            const topStep = values.topSpacing * scale;
            for (let i = 0; ; i += 1) {
                const y = originY + i * topStep;
                if (y > originY + drawHeight - 8) break;
                ctx.beginPath();
                ctx.moveTo(originX + 8, y);
                ctx.lineTo(originX + drawWidth - 8, y);
                ctx.stroke();
            }
        } else {
            // bottom bars are parallel to the short length direction (horizontal lines)
            ctx.strokeStyle = BOTTOM_BAR_COLOR;
            const bottomStep = values.bottomSpacing * scale;
            for (let i = 0; ; i += 1) {
                const y = originY + i * bottomStep;
                if (y > originY + drawHeight - 8) break;
                ctx.beginPath();
                ctx.moveTo(originX + 8, y);
                ctx.lineTo(originX + drawWidth - 8, y);
                ctx.stroke();
            }

            // top bars are distribution bars parallel to the long width direction (vertical lines)
            ctx.strokeStyle = TOP_BAR_COLOR;
            const topStep = values.topSpacing * scale;
            for (let i = 0; ; i += 1) {
                const x = originX + i * topStep;
                if (x > originX + drawWidth - 8) break;
                ctx.beginPath();
                ctx.moveTo(x, originY + 8);
                ctx.lineTo(x, originY + drawHeight - 8);
                ctx.stroke();
            }
        }
    } else {
        const xBars = Math.max(2, Math.floor(values.width / values.bottomSpacing) + 1);
        const yBars = Math.max(2, Math.floor(values.length / values.topSpacing) + 1);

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
        for (let j = 0; j < yBars; j += 1) {
            const y = originY + (j * values.topSpacing * scale);
            if (y > originY + drawHeight) break;
            ctx.beginPath();
            ctx.moveTo(originX + 8, y);
            ctx.lineTo(originX + drawWidth - 8, y);
            ctx.stroke();
        }
    }
    ctx.restore();



}

let currentDesignValues = null;

function syncDesign() {
    const values = getDesignValues();
    currentDesignValues = values;
    resizeCanvas();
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
    // Ensure canvas is sized correctly on initial load
    resizeCanvas();
    renderSummary({slabType: '', lengthM: 0, widthM: 0, thickness: 0, cover: 0, topDiameter: 0, bottomDiameter: 0, topSpacing: 0, bottomSpacing: 0});
});
function resizeCanvas() {
    const ratio = window.devicePixelRatio || 1;
    const dispW = Math.max(1, Math.floor(slabCanvas.clientWidth));
    const dispH = Math.max(1, Math.floor(slabCanvas.clientHeight));
    const width = Math.max(1, Math.floor(dispW * ratio));
    const height = Math.max(1, Math.floor(dispH * ratio));
    slabCanvas.width = width;
    slabCanvas.height = height;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, dispW, dispH);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, dispW, dispH);
    if (currentDesignValues) {
        drawSlab(currentDesignValues);
    }
}

window.addEventListener('resize', resizeCanvas);
