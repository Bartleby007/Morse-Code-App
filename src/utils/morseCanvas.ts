import {
  EncodedMessage,
  MORSE_ALPHABET,
  MORSE_DIGITS,
  MorseCharToken,
  MorseWord,
} from './morse';

export type ExportFormat = 'png' | 'jpeg';

export interface RenderCardOptions {
  encoded: EncodedMessage;
  title: string;
  includeTitle: boolean;
  format: ExportFormat;
  includeLegend: boolean;
}

const COLORS = {
  outerPaper: '#F6F3EA',
  cardPaper: '#FCFBF7',
  forestInk: '#234B3A',
  deepInk: '#1E2421',
  mutedInk: '#5C645E',
  hairline: '#D6D0C0',
  pencilLine: '#C9C1AE',
  legendCellBg: '#F4F0E5',
};

const DOT_RADIUS = 5.5;
const DASH_WIDTH = 28;
const DASH_HEIGHT = 11;
const SYMBOL_GAP = 7;
const LETTER_GAP = 24;
const WORD_SLASH_GAP = 42;
const ROW_HEIGHT = 68;

function measureCodeWidth(code: string): number {
  let width = 0;
  for (let i = 0; i < code.length; i++) {
    width += code[i] === '.' ? DOT_RADIUS * 2 : DASH_WIDTH;
    if (i < code.length - 1) {
      width += SYMBOL_GAP;
    }
  }
  return Math.max(width, 28);
}

function measureWordWidth(word: MorseWord): number {
  let width = 0;
  for (let i = 0; i < word.tokens.length; i++) {
    width += measureCodeWidth(word.tokens[i].code);
    if (i < word.tokens.length - 1) {
      width += LETTER_GAP;
    }
  }
  return width;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.closePath();
}

function drawMorseGlyphs(
  ctx: CanvasRenderingContext2D,
  code: string,
  startX: number,
  centerY: number,
  dotRadius = DOT_RADIUS,
  dashWidth = DASH_WIDTH,
  dashHeight = DASH_HEIGHT,
  symbolGap = SYMBOL_GAP,
  color = COLORS.deepInk
) {
  let cursorX = startX;
  ctx.fillStyle = color;

  for (let i = 0; i < code.length; i++) {
    if (code[i] === '.') {
      ctx.beginPath();
      ctx.arc(cursorX + dotRadius, centerY, dotRadius, 0, Math.PI * 2);
      ctx.fill();
      cursorX += dotRadius * 2 + symbolGap;
    } else {
      drawRoundedRect(
        ctx,
        cursorX,
        centerY - dashHeight / 2,
        dashWidth,
        dashHeight,
        dashHeight / 2
      );
      ctx.fill();
      cursorX += dashWidth + symbolGap;
    }
  }
}

function drawScoutCompassMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number
) {
  ctx.save();
  ctx.strokeStyle = COLORS.forestInk;
  ctx.fillStyle = COLORS.forestInk;
  ctx.lineWidth = 1.75;

  // Outer compass ring
  ctx.beginPath();
  ctx.arc(cx, cy, size, 0, Math.PI * 2);
  ctx.stroke();

  // Four-point compass star
  const inner = size * 0.28;
  const outer = size * 0.72;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outer);
  ctx.lineTo(cx + inner, cy - inner);
  ctx.lineTo(cx + outer, cy);
  ctx.lineTo(cx + inner, cy + inner);
  ctx.lineTo(cx, cy + outer);
  ctx.lineTo(cx - inner, cy + inner);
  ctx.lineTo(cx - outer, cy);
  ctx.lineTo(cx - inner, cy - inner);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function layoutPuzzleRows(
  encoded: EncodedMessage,
  maxContentWidth: number
): MorseWord[][][] {
  // Returns array of visual rows, each row is an array of MorseWords
  // Preserves explicit user paragraph breaks as null-ish empty rows
  const visualRows: MorseWord[][][] = [];

  for (const line of encoded.lines) {
    if (line.words.length === 0) {
      visualRows.push([]);
      continue;
    }

    const lineRows: MorseWord[][] = [];
    let currentRow: MorseWord[] = [];
    let currentWidth = 0;

    for (const word of line.words) {
      const wordW = measureWordWidth(word);
      const addedWidth = currentRow.length === 0 ? wordW : WORD_SLASH_GAP + wordW;

      if (currentRow.length > 0 && currentWidth + addedWidth > maxContentWidth) {
        lineRows.push(currentRow);
        currentRow = [word];
        currentWidth = wordW;
      } else {
        currentRow.push(word);
        currentWidth += addedWidth;
      }
    }

    if (currentRow.length > 0) {
      lineRows.push(currentRow);
    }

    visualRows.push(lineRows);
  }

  return visualRows;
}

export async function renderMorseCardToBlob(
  options: RenderCardOptions
): Promise<Blob> {
  const { encoded, title, includeTitle, format, includeLegend } = options;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const cardWidth = 1120;
  const outerMargin = 32;
  const cardPaddingX = 64;
  const contentWidth = cardWidth - outerMargin * 2 - cardPaddingX * 2;

  const visualParagraphs = layoutPuzzleRows(encoded, contentWidth);

  let totalRowUnits = 0;
  for (const paragraph of visualParagraphs) {
    if (paragraph.length === 0) {
      totalRowUnits += 0.55;
    } else {
      totalRowUnits += paragraph.length;
    }
  }
  totalRowUnits = Math.max(totalRowUnits, 1);

  const headerHeight = includeTitle ? 134 : 0;
  const puzzleTopPadding = includeTitle ? 34 : 46;
  const puzzleHeight = totalRowUnits * ROW_HEIGHT + 24;
  const legendTopGap = includeLegend ? 28 : 0;
  const legendHeight = includeLegend ? 310 : 0;
  const footerHeight = 36;

  const cardHeight = Math.max(
    includeTitle ? 380 : 280,
    outerMargin * 2 +
      headerHeight +
      puzzleTopPadding +
      puzzleHeight +
      legendTopGap +
      legendHeight +
      footerHeight
  );

  const dpr = 2;
  const canvas = document.createElement('canvas');
  canvas.width = cardWidth * dpr;
  canvas.height = cardHeight * dpr;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas context.');
  }

  ctx.scale(dpr, dpr);

  // Solid outer field paper fill (prevents black JPEG background)
  ctx.fillStyle = COLORS.outerPaper;
  ctx.fillRect(0, 0, cardWidth, cardHeight);

  // Inner card surface
  const innerX = outerMargin;
  const innerY = outerMargin;
  const innerW = cardWidth - outerMargin * 2;
  const innerH = cardHeight - outerMargin * 2;

  ctx.fillStyle = COLORS.cardPaper;
  drawRoundedRect(ctx, innerX, innerY, innerW, innerH, 8);
  ctx.fill();

  // Outer scout border
  ctx.strokeStyle = COLORS.forestInk;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, innerX, innerY, innerW, innerH, 8);
  ctx.stroke();

  // Inner fine hairline rule
  ctx.strokeStyle = COLORS.hairline;
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, innerX + 10, innerY + 10, innerW - 20, innerH - 20, 4);
  ctx.stroke();

  // Optional header emblem & title
  const centerX = cardWidth / 2;
  if (includeTitle) {
    drawScoutCompassMark(ctx, centerX, innerY + 46, 15);

    const cleanTitle = title.trim() || 'Secret Morse Challenge';
    ctx.fillStyle = COLORS.deepInk;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 32px "Fraunces", Georgia, serif';
    ctx.fillText(cleanTitle, centerX, innerY + 96, contentWidth);

    // Header divider rule
    ctx.strokeStyle = COLORS.hairline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(innerX + cardPaddingX, innerY + headerHeight);
    ctx.lineTo(innerX + innerW - cardPaddingX, innerY + headerHeight);
    ctx.stroke();
  }

  // Puzzle body — ONLY MORSE CODE (no answer letters!)
  let cursorY = innerY + headerHeight + puzzleTopPadding;

  for (const paragraph of visualParagraphs) {
    if (paragraph.length === 0) {
      cursorY += ROW_HEIGHT * 0.55;
      continue;
    }

    for (const rowWords of paragraph) {
      let rowWidth = 0;
      for (let wIdx = 0; wIdx < rowWords.length; wIdx++) {
        rowWidth += measureWordWidth(rowWords[wIdx]);
        if (wIdx < rowWords.length - 1) {
          rowWidth += WORD_SLASH_GAP;
        }
      }

      // Center-align short rows or left-align multi-row puzzles for tidy readability
      const startX =
        visualParagraphs.length === 1 && paragraph.length === 1
          ? (cardWidth - rowWidth) / 2
          : innerX + cardPaddingX;

      let cursorX = startX;
      const symbolCenterY = cursorY + 18;
      const pencilLineY = cursorY + 44;

      for (let wIdx = 0; wIdx < rowWords.length; wIdx++) {
        const word = rowWords[wIdx];

        for (let tIdx = 0; tIdx < word.tokens.length; tIdx++) {
          const token: MorseCharToken = word.tokens[tIdx];
          const codeW = measureCodeWidth(token.code);

          // Draw only the dots and dashes
          drawMorseGlyphs(ctx, token.code, cursorX, symbolCenterY);

          // Draw a clean blank pencil guide line underneath (zero letters!)
          ctx.strokeStyle = COLORS.pencilLine;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cursorX, pencilLineY);
          ctx.lineTo(cursorX + codeW, pencilLineY);
          ctx.stroke();

          cursorX += codeW;
          if (tIdx < word.tokens.length - 1) {
            cursorX += LETTER_GAP;
          }
        }

        // Draw subtle word separator slash between words
        if (wIdx < rowWords.length - 1) {
          const slashX = cursorX + WORD_SLASH_GAP / 2;
          ctx.strokeStyle = '#A8A08E';
          ctx.lineWidth = 1.75;
          ctx.beginPath();
          ctx.moveTo(slashX - 5, symbolCenterY + 11);
          ctx.lineTo(slashX + 5, symbolCenterY - 11);
          ctx.stroke();

          cursorX += WORD_SLASH_GAP;
        }
      }

      cursorY += ROW_HEIGHT;
    }
  }

  // Optional Morse Code Key Legend (A-Z and 0-9 reference grid)
  if (includeLegend) {
    const legendStartY = cursorY + legendTopGap;

    ctx.strokeStyle = COLORS.hairline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(innerX + cardPaddingX, legendStartY);
    ctx.lineTo(innerX + innerW - cardPaddingX, legendStartY);
    ctx.stroke();

    ctx.fillStyle = COLORS.forestInk;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '700 17px "Fraunces", Georgia, serif';
    ctx.fillText('Morse Code Reference Key', innerX + cardPaddingX, legendStartY + 26);

    const gridTop = legendStartY + 48;
    const items = [...MORSE_ALPHABET, ...MORSE_DIGITS]; // 36 items -> 6 cols x 6 rows
    const cols = 6;
    const rows = 6;
    const colGap = 12;
    const rowGap = 8;
    const cellW = (contentWidth - colGap * (cols - 1)) / cols;
    const cellH = 34;

    for (let idx = 0; idx < items.length; idx++) {
      const col = Math.floor(idx / rows);
      const row = idx % rows;
      const cellX = innerX + cardPaddingX + col * (cellW + colGap);
      const cellY = gridTop + row * (cellH + rowGap);

      ctx.fillStyle = COLORS.legendCellBg;
      drawRoundedRect(ctx, cellX, cellY, cellW, cellH, 4);
      ctx.fill();

      ctx.strokeStyle = COLORS.hairline;
      ctx.lineWidth = 1;
      drawRoundedRect(ctx, cellX, cellY, cellW, cellH, 4);
      ctx.stroke();

      const item = items[idx];
      ctx.fillStyle = COLORS.forestInk;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '600 14px "IBM Plex Mono", monospace';
      ctx.fillText(item.char, cellX + 10, cellY + cellH / 2 + 0.5);

      drawMorseGlyphs(
        ctx,
        item.code,
        cellX + 32,
        cellY + cellH / 2,
        2.7,
        12,
        5.4,
        3.5,
        COLORS.deepInk
      );
    }
  }

  const mimeType = format === 'jpeg' ? 'image/jpeg' : 'image/png';
  const quality = format === 'jpeg' ? 0.95 : undefined;

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to generate challenge image.'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

export async function downloadMorseCard(options: RenderCardOptions): Promise<void> {
  const blob = await renderMorseCardToBlob(options);
  const url = URL.createObjectURL(blob);
  const ext = options.format === 'jpeg' ? 'jpg' : 'png';

  const slugSource = options.includeTitle
    ? options.title.trim() || 'morse-challenge'
    : 'morse-challenge';
  const slug = slugSource
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug || 'morse-challenge'}.${ext}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
