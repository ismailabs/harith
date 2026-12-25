// Procedural true-square pixel-art alpine valley (day & sunset) + clickable Harith pixel sprite

window.HarithMeadow = (function () {
  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function sizeCanvasToElement(canvas, targetPixelSize, minW, minH) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(minW, Math.round((rect.width || 320) / targetPixelSize));
    const h = Math.max(minH, Math.round((rect.height || 180) / targetPixelSize));
    canvas.width = w;
    canvas.height = h;
    return { w, h };
  }

  function drawSkyValley() {
    const canvas = document.getElementById('heroSkyCanvas');
    if (!canvas) return;
    const { w, h } = sizeCanvasToElement(canvas, 4.5, 80, 120);
    const ctx = canvas.getContext('2d');

    // Sky gradient bands
    const band1 = Math.round(h * 0.22);
    const band2 = Math.round(h * 0.45);
    const band3 = Math.round(h * 0.7);
    ctx.fillStyle = '#7ab9ee';
    ctx.fillRect(0, 0, w, band1);
    ctx.fillStyle = '#8cc8f5';
    ctx.fillRect(0, band1, w, band2 - band1);
    ctx.fillStyle = '#aee0fb';
    ctx.fillRect(0, band2, w, band3 - band2);
    ctx.fillStyle = '#cfe8fb';
    ctx.fillRect(0, band3, w, h - band3);

    // Pixel Sun
    const sunX = Math.max(w - 58, Math.round(w * 0.8));
    ctx.fillStyle = '#ffe596';
    ctx.fillRect(sunX, 18, 16, 16);
    ctx.fillStyle = '#ffb547';
    ctx.fillRect(sunX + 3, 21, 10, 10);

    // Blocky pixel clouds
    function cloud(x, y, s) {
      ctx.fillStyle = '#f5f1e4';
      ctx.fillRect(x, y, Math.round(22 * s), Math.round(6 * s));
      ctx.fillRect(x + Math.round(4 * s), y - Math.round(4 * s), Math.round(12 * s), Math.round(4 * s));
      ctx.fillStyle = '#dceef9';
      ctx.fillRect(x + Math.round(2 * s), y + Math.round(4 * s), Math.round(18 * s), Math.round(2 * s));
    }
    cloud(Math.round(w * 0.08), 26, 1.3);
    cloud(Math.round(w * 0.44), 18, 1.1);
    if (w > 180) cloud(Math.round(w * 0.66), 38, 1.0);

    // Distant slate mountains anchored relative to horizon
    const horizon = Math.round(h * 0.78);
    const peakCount = Math.max(2, Math.round(w / 78));
    const span = w / peakCount;

    for (let i = 0; i < peakCount; i += 1) {
      const pw = Math.round(span * 1.25);
      const px = Math.round(i * span - pw * 0.12);
      const peakH = Math.round(h * (i % 2 === 0 ? 0.42 : 0.34));
      const topY = Math.max(36, horizon - peakH);
      const mid = px + Math.floor(pw / 2);
      const litCol = i % 2 === 0 ? '#a6bfd9' : '#95b2cf';
      const shadowCol = i % 2 === 0 ? '#8ca8c7' : '#7896b7';

      for (let row = topY; row < horizon; row += 2) {
        const progress = (row - topY) / (horizon - topY);
        const half = Math.floor((pw / 2) * progress);
        ctx.fillStyle = litCol;
        ctx.fillRect(mid - half, row, half, 2);
        ctx.fillStyle = shadowCol;
        ctx.fillRect(mid, row, half, 2);
      }

      ctx.fillStyle = '#f5f1e4';
      const capH = Math.min(14, Math.round(peakH * 0.25));
      for (let row = topY; row < topY + capH; row += 2) {
        const progress = (row - topY) / (horizon - topY);
        const half = Math.max(2, Math.floor((pw / 2) * progress));
        ctx.fillRect(mid - half, row, half * 2, 2);
      }
    }

    // Midground pine ridge
    ctx.fillStyle = '#4e7122';
    ctx.fillRect(0, horizon - 4, w, h - (horizon - 4));
    for (let x = 2; x < w; x += 12) {
      const hTree = 12 + ((x * 7) % 10);
      const top = horizon - 4 - hTree;
      ctx.fillStyle = x % 24 === 2 ? '#3b5819' : '#43641c';
      ctx.fillRect(x + 3, top, 2, 3);
      ctx.fillRect(x + 2, top + 3, 4, 3);
      ctx.fillRect(x + 1, top + 6, 6, 4);
      ctx.fillRect(x, top + 10, 8, Math.max(2, hTree - 10));
    }
  }

  function drawSunsetValley() {
    const canvas = document.getElementById('sunsetCanvas');
    if (!canvas) return;
    const { w, h } = sizeCanvasToElement(canvas, 4.5, 80, 110);
    const ctx = canvas.getContext('2d');

    const b1 = Math.round(h * 0.18);
    const b2 = Math.round(h * 0.36);
    const b3 = Math.round(h * 0.56);
    const b4 = Math.round(h * 0.76);
    ctx.fillStyle = '#829ec2';
    ctx.fillRect(0, 0, w, b1);
    ctx.fillStyle = '#b498b8';
    ctx.fillRect(0, b1, w, b2 - b1);
    ctx.fillStyle = '#dd9788';
    ctx.fillRect(0, b2, w, b3 - b2);
    ctx.fillStyle = '#f08a6f';
    ctx.fillRect(0, b3, w, b4 - b3);
    ctx.fillStyle = '#ffb547';
    ctx.fillRect(0, b4, w, h - b4);

    // Subtle pixel stars in upper band
    ctx.fillStyle = '#f5f1e4';
    for (let i = 0; i < 6; i += 1) {
      const sx = Math.round(((i + 0.5) / 6) * w);
      const sy = 8 + ((i * 7) % 14);
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Setting pixel sun
    const sunX = Math.round(w * 0.5) - 12;
    ctx.fillStyle = '#ffe596';
    ctx.fillRect(sunX, Math.round(h * 0.64), 24, 20);

    // Mountain silhouettes
    ctx.fillStyle = '#1c2431';
    for (let x = 0; x < w; x += 2) {
      const ridge =
        Math.round(h * 0.76) +
        Math.round(Math.sin(x * 0.035) * 12 + Math.cos(x * 0.08) * 7);
      ctx.fillRect(x, ridge, 2, h - ridge);
    }
  }

  function initInteractiveMeadow(getBubbleList) {
    const stage = document.getElementById('meadowStage');
    const canvas = document.getElementById('meadowCanvas');
    const bubble = document.getElementById('meadowBubble');
    const bubbleText = document.getElementById('meadowBubbleText');
    if (!stage || !canvas || !bubble || !bubbleText) return { refreshBubble: () => {} };

    const ctx = canvas.getContext('2d');
    let W = 320;
    let H = 56;
    let charRatio = 0.5;
    let targetRatio = 0.5;
    let facing = 1;
    let tick = 0;
    let bubbleIdx = 0;

    function syncSize() {
      const sized = sizeCanvasToElement(canvas, 3.6, 90, 44);
      W = sized.w;
      H = sized.h;
    }

    function drawGrassLayer() {
      const turfY = Math.round(H * 0.52);
      ctx.clearRect(0, 0, W, H);

      ctx.fillStyle = '#6b911e';
      ctx.fillRect(0, turfY, W, H - turfY);
      ctx.fillStyle = '#7ea827';
      ctx.fillRect(0, turfY, W, 9);

      for (let x = 0; x < W; x += 6) {
        const blade = ((x * 13) % 5) + 2;
        ctx.fillStyle = x % 12 === 0 ? '#93bf34' : '#5b7d17';
        ctx.fillRect(x, turfY - (blade % 3), 2, 3);
        if (x % 36 === 0) {
          ctx.fillStyle = '#f5f1e4';
          ctx.fillRect(x + 2, turfY + 5 + (x % 7), 2, 2);
        }
        if (x % 54 === 0) {
          ctx.fillStyle = '#ffb547';
          ctx.fillRect(x + 1, turfY + 10 + (x % 5), 2, 2);
        }
      }

      ctx.fillStyle = '#587817';
      ctx.fillRect(0, H - 9, W, 9);
    }

    function drawHarithSprite(x, walking, frame) {
      const baseY = Math.round(H * 0.8);
      const px = Math.round(x);
      const bob = walking ? (frame % 2 === 0 ? -1 : 0) : frame % 40 < 20 ? 0 : -1;
      const legSwing = walking ? (frame % 2 === 0 ? 2 : -2) : 0;

      // Ground shadow
      ctx.fillStyle = 'rgba(28, 36, 49, 0.35)';
      ctx.fillRect(px - 6, baseY + 1, 12, 2);

      // Legs
      ctx.fillStyle = '#1c2431';
      ctx.fillRect(px - 4, baseY - 8 + (legSwing > 0 ? -1 : 0), 3, 8);
      ctx.fillRect(px + 1, baseY - 8 + (legSwing < 0 ? -1 : 0), 3, 8);

      // Torso: Harith's bright orange uniform shirt + navy collar
      ctx.fillStyle = '#f05a28';
      ctx.fillRect(px - 5, baseY - 18 + bob, 10, 10);
      ctx.fillStyle = '#1c2431';
      ctx.fillRect(px - 3, baseY - 18 + bob, 6, 3);
      ctx.fillStyle = '#f5f1e4';
      ctx.fillRect(px - 1, baseY - 15 + bob, 2, 1);

      // Arms
      ctx.fillStyle = '#f05a28';
      ctx.fillRect(px - 8, baseY - 18 + bob + (walking ? legSwing : 0), 3, 7);
      ctx.fillRect(px + 5, baseY - 18 + bob - (walking ? legSwing : 0), 3, 7);
      ctx.fillStyle = '#c88c64';
      ctx.fillRect(px - 8, baseY - 11 + bob + (walking ? legSwing : 0), 3, 2);
      ctx.fillRect(px + 5, baseY - 11 + bob - (walking ? legSwing : 0), 3, 2);

      // Head & spiky dark hair
      ctx.fillStyle = '#c88c64';
      ctx.fillRect(px - 5, baseY - 28 + bob, 10, 10);
      ctx.fillStyle = '#141820';
      ctx.fillRect(px - 5, baseY - 31 + bob, 10, 4);
      ctx.fillRect(px - 4, baseY - 33 + bob, 2, 2);
      ctx.fillRect(px, baseY - 33 + bob, 2, 2);
      ctx.fillRect(px + 3, baseY - 32 + bob, 2, 2);

      const eyeOffset = facing >= 0 ? 1 : -1;
      ctx.fillStyle = '#1c2431';
      ctx.fillRect(px - 3 + eyeOffset, baseY - 24 + bob, 2, 2);
      ctx.fillRect(px + 1 + eyeOffset, baseY - 24 + bob, 2, 2);
    }

    function updateBubblePosition() {
      const pct = Math.max(18, Math.min(82, charRatio * 100));
      bubble.style.left = pct + '%';
    }

    function updateBubbleCopy() {
      const list = getBubbleList();
      if (!list || !list.length) return;
      bubbleText.textContent = list[bubbleIdx % list.length];
    }

    function moveToClientX(clientX) {
      const rect = stage.getBoundingClientRect();
      targetRatio = Math.max(0.08, Math.min(0.92, (clientX - rect.left) / rect.width));
      facing = targetRatio >= charRatio ? 1 : -1;
      bubbleIdx += 1;
      updateBubbleCopy();
      if (reducedMotion) {
        charRatio = targetRatio;
        drawGrassLayer();
        drawHarithSprite(charRatio * W, false, 0);
        updateBubblePosition();
      }
    }

    stage.addEventListener('click', (e) => moveToClientX(e.clientX));
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        targetRatio = Math.max(0.08, charRatio - 0.08);
        facing = -1;
      } else if (e.key === 'ArrowRight') {
        targetRatio = Math.min(0.92, charRatio + 0.08);
        facing = 1;
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        bubbleIdx += 1;
        updateBubbleCopy();
      }
    });

    function loop() {
      tick += 1;
      const diff = targetRatio - charRatio;
      const walking = Math.abs(diff * W) > 1.5;
      if (walking) {
        charRatio += Math.sign(diff) * Math.min(1.6 / W, Math.abs(diff));
      }
      drawGrassLayer();
      drawHarithSprite(charRatio * W, walking, Math.floor(tick / 6));
      updateBubblePosition();

      if (!reducedMotion) {
        requestAnimationFrame(loop);
      }
    }

    syncSize();
    updateBubbleCopy();
    drawGrassLayer();
    drawHarithSprite(charRatio * W, false, 0);
    updateBubblePosition();
    if (!reducedMotion) {
      requestAnimationFrame(loop);
    }

    window.addEventListener('resize', () => {
      syncSize();
      drawSkyValley();
      drawSunsetValley();
      drawGrassLayer();
      drawHarithSprite(charRatio * W, false, 0);
    });

    return { refreshBubble: updateBubbleCopy };
  }

  return {
    drawSkyValley,
    drawSunsetValley,
    initInteractiveMeadow,
  };
})();
