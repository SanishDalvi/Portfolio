/**
 * Change this hex color to customize the ID card background color.
 * Default: #F8F8FF (Ghost White)
 */
export const ID_CARD_BG_COLOR = '#F8F8FF';

/**
 * Flood-fills pure white outer pixels connected to the image edges so a
 * paper-cutout sticker image keeps its white inner rim & faint die-cut edge
 * while sitting cleanly with a soft drop shadow on top of any ID card color.
 */
function isolatePaperSticker(img: HTMLImageElement): HTMLCanvasElement {
  const w = img.width;
  const h = img.height;
  const temp = document.createElement('canvas');
  temp.width = w;
  temp.height = h;
  const ctx = temp.getContext('2d');
  if (!ctx) return temp;

  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const isOuterWhite = (idx: number) => {
    const p = idx * 4;
    if (d[p + 3] < 20) return true;
    return d[p] >= 244 && d[p + 1] >= 244 && d[p + 2] >= 244;
  };

  const push = (x: number, y: number) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const idx = y * w + x;
    if (visited[idx]) return;
    if (!isOuterWhite(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  // Seed flood-fill from all 4 outer edges
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    d[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    push(x + 1, y);
    push(x - 1, y);
    push(x, y + 1);
    push(x, y - 1);
  }

  ctx.putImageData(imgData, 0, 0);
  return temp;
}

/**
 * Generates ultra-crisp 2048x2880 pass textures:
 * plain clean surface, @handle top-right, paper-cutout sticker portrait
 * resting with subtle elevation shadow, and crisp footer title.
 */
export async function createLanyardAssets(options: {
  fullName: string;
  handle: string;
  photoUrl?: string;
  accentHex?: string;
}): Promise<{
  frontImage: string;
  backImage: string;
  strapImage: string;
  cardColor: string;
  strapColor: string;
}> {
  const cardBg = ID_CARD_BG_COLOR;
  const strapColor = '#141517';
  const accent = options.accentHex ?? '#7AF298';
  const handleText = options.handle || '@SanishDalvi';

  if (typeof document === 'undefined') {
    return { frontImage: '', backImage: '', strapImage: '', cardColor: cardBg, strapColor };
  }

  const loadPhoto = (url: string): Promise<HTMLImageElement | null> =>
    new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });

  const userImg = options.photoUrl ? await loadPhoto(options.photoUrl) : null;

  // Front Card — ultra-sharp 2048x2880
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = 2048;
  frontCanvas.height = 2880;
  const fctx = frontCanvas.getContext('2d');
  if (fctx) {
    fctx.fillStyle = cardBg;
    fctx.fillRect(0, 0, 2048, 2880);

    // Top-right @handle right beside the slot
    fctx.fillStyle = '#6B7280';
    fctx.font = '500 66px "JetBrains Mono", monospace';
    fctx.textAlign = 'right';
    fctx.fillText(handleText, 1890, 275);
    fctx.textAlign = 'left';

    // Center portrait stuck on top like a physical white paper sticker cutout
    if (userImg) {
      const stickerCanvas = isolatePaperSticker(userImg);
      const px = 140;
      const py = 440;
      const pw = 1768;
      const ph = 2000;
      const scale = Math.min(pw / stickerCanvas.width, ph / stickerCanvas.height);
      const dw = stickerCanvas.width * scale;
      const dh = stickerCanvas.height * scale;
      const dx = px + (pw - dw) / 2;
      const dy = py + (ph - dh);

      fctx.save();
      fctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
      fctx.shadowBlur = 38;
      fctx.shadowOffsetX = 0;
      fctx.shadowOffsetY = 14;
      fctx.drawImage(stickerCanvas, dx, dy, dw, dh);
      fctx.restore();
    } else {
      // Fallback high-contrast cutout-style silhouette
      fctx.save();
      fctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
      fctx.shadowBlur = 28;
      fctx.shadowOffsetY = 10;
      fctx.fillStyle = '#FFFFFF';
      fctx.beginPath();
      fctx.arc(1024, 1260, 480, 0, Math.PI * 2);
      fctx.fill();
      fctx.beginPath();
      fctx.moveTo(220, 2880);
      fctx.quadraticCurveTo(320, 1780, 1024, 1780);
      fctx.quadraticCurveTo(1728, 1780, 1828, 2880);
      fctx.closePath();
      fctx.fill();
      fctx.restore();

      fctx.fillStyle = '#18181B';
      fctx.beginPath();
      fctx.moveTo(310, 2880);
      fctx.quadraticCurveTo(400, 1860, 1024, 1860);
      fctx.quadraticCurveTo(1648, 1860, 1738, 2880);
      fctx.closePath();
      fctx.fill();

      fctx.fillStyle = '#E5E7EB';
      fctx.beginPath();
      fctx.roundRect(904, 1520, 240, 380, 80);
      fctx.fill();

      fctx.fillStyle = '#EAECEF';
      fctx.strokeStyle = '#18181B';
      fctx.lineWidth = 14;
      fctx.beginPath();
      fctx.ellipse(1024, 1260, 340, 420, 0, 0, Math.PI * 2);
      fctx.fill();
      fctx.stroke();

      fctx.fillStyle = '#FFFFFF';
      fctx.font = '700 180px "Space Grotesk", sans-serif';
      fctx.textAlign = 'center';
      fctx.fillText('SD', 1024, 2410);
      fctx.textAlign = 'left';
    }

    // Crisp bottom identity bar
    fctx.fillStyle = cardBg;
    fctx.globalAlpha = 0.94;
    fctx.fillRect(0, 2490, 2048, 390);
    fctx.globalAlpha = 1;

    fctx.fillStyle = '#111111';
    fctx.font = '700 112px "Space Grotesk", sans-serif';
    fctx.fillText(options.fullName.toUpperCase(), 130, 2645);

    fctx.fillStyle = '#52525B';
    fctx.font = '600 54px "JetBrains Mono", monospace';
    fctx.fillText('AI/ML & DATA ENGINEER', 130, 2742);
  }

  // Back Card — plain crisp card with high-DPI dark ink
  const backCanvas = document.createElement('canvas');
  backCanvas.width = 2048;
  backCanvas.height = 2880;
  const bctx = backCanvas.getContext('2d');
  if (bctx) {
    bctx.fillStyle = cardBg;
    bctx.fillRect(0, 0, 2048, 2880);

    bctx.fillStyle = '#6B7280';
    bctx.font = '600 54px "JetBrains Mono", monospace';
    bctx.fillText(handleText, 140, 320);

    bctx.fillStyle = '#111111';
    bctx.font = '700 118px "Space Grotesk", sans-serif';
    bctx.fillText(options.fullName.toUpperCase(), 140, 500);

    bctx.fillStyle = '#52525B';
    bctx.font = '500 58px "Inter", sans-serif';
    bctx.fillText('B.Tech CSE (AI & ML) · PCCOE Pune', 140, 600);

    const lines = [
      'Applied Machine Learning',
      'Hybrid RAG & LLM Systems',
      'Serverless Data Pipelines',
      'Python · C++ · PyTorch',
    ];
    lines.forEach((txt, i) => {
      const py = 820 + i * 220;
      bctx.fillStyle = '#FFFFFF';
      bctx.strokeStyle = '#E4E4E7';
      bctx.lineWidth = 6;
      bctx.beginPath();
      bctx.roundRect(140, py, 1768, 160, 32);
      bctx.fill();
      bctx.stroke();

      bctx.fillStyle = '#111111';
      bctx.font = '600 60px "Inter", sans-serif';
      bctx.fillText(`0${i + 1}   ${txt}`, 210, py + 102);
    });

    bctx.fillStyle = '#52525B';
    bctx.font = '500 52px "JetBrains Mono", monospace';
    bctx.fillText('sanishdalvi@gmail.com', 140, 2360);
    bctx.fillText('github.com/SanishDalvi', 140, 2460);

    bctx.fillStyle = '#111111';
    bctx.font = '600 46px "JetBrains Mono", monospace';
    bctx.fillText('CLICK PASS TO FLIP ↻', 140, 2660);
  }

  // Sleek dark lanyard strap with subtle crisp accent edge
  const strapCanvas = document.createElement('canvas');
  strapCanvas.width = 1024;
  strapCanvas.height = 256;
  const sctx = strapCanvas.getContext('2d');
  if (sctx) {
    sctx.fillStyle = strapColor;
    sctx.fillRect(0, 0, 1024, 256);

    sctx.fillStyle = accent;
    sctx.fillRect(0, 14, 1024, 6);
    sctx.fillRect(0, 236, 1024, 6);

    sctx.fillStyle = '#FFFFFF';
    sctx.font = '700 58px "Space Grotesk", sans-serif';
    sctx.fillText(`${options.fullName.toUpperCase()}  ·  AI / ML`, 56, 148);
  }

  return {
    frontImage: frontCanvas.toDataURL('image/png'),
    backImage: backCanvas.toDataURL('image/png'),
    strapImage: strapCanvas.toDataURL('image/png'),
    cardColor: cardBg,
    strapColor,
  };
}
