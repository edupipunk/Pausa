import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Pause, Play, RotateCw, Sparkles } from 'lucide-react';

const COLS = 8;
const ROWS = 12;
const DROP_INTERVAL_MS = 1150;

interface PieceShape {
  matrix: number[][];
  color: string;
}

const PIECES: PieceShape[] = [
  { matrix: [[1, 1, 1]], color: '#84A98C' },
  {
    matrix: [
      [1, 1],
      [1, 1],
    ],
    color: '#CAD2C5',
  },
  {
    matrix: [
      [1, 0],
      [1, 0],
      [1, 1],
    ],
    color: '#52796F',
  },
  {
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    color: '#84A98C',
  },
  {
    matrix: [[1, 1]],
    color: '#94A3B8',
  },
  {
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    color: '#52796F',
  },
];

function createEmptyGrid(): (string | null)[][] {
  return Array.from({ length: ROWS }, () => Array<string | null>(COLS).fill(null));
}

function rotateMatrix(matrix: number[][]): number[][] {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated: number[][] = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      rotated[c][rows - 1 - r] = matrix[r][c];
    }
  }
  return rotated;
}

interface ActivePiece {
  x: number;
  y: number;
  matrix: number[][];
  color: string;
}

function spawnPiece(): ActivePiece {
  const shape = PIECES[Math.floor(Math.random() * PIECES.length)];
  const x = Math.floor((COLS - shape.matrix[0].length) / 2);
  return {
    x,
    y: 0,
    matrix: shape.matrix.map((row) => [...row]),
    color: shape.color,
  };
}

export default function CalmBlocksCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gridRef = useRef<(string | null)[][]>(createEmptyGrid());
  const pieceRef = useRef<ActivePiece>(spawnPiece());
  const clearingRowsRef = useRef<{ rows: number[]; alpha: number } | null>(null);
  const resettingRef = useRef<{ alpha: number } | null>(null);
  const lastDropRef = useRef<number>(performance.now());

  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const [calmNotice, setCalmNotice] = useState<string | null>(null);

  const collides = useCallback(
    (piece: ActivePiece, dx: number, dy: number, testMatrix = piece.matrix): boolean => {
      const grid = gridRef.current;
      for (let r = 0; r < testMatrix.length; r++) {
        for (let c = 0; c < testMatrix[r].length; c++) {
          if (!testMatrix[r][c]) continue;
          const nx = piece.x + c + dx;
          const ny = piece.y + r + dy;
          if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
          if (ny >= 0 && grid[ny][nx] !== null) return true;
        }
      }
      return false;
    },
    []
  );

  const lockPieceAndCheck = useCallback(() => {
    const piece = pieceRef.current;
    const grid = gridRef.current;

    for (let r = 0; r < piece.matrix.length; r++) {
      for (let c = 0; c < piece.matrix[r].length; c++) {
        if (!piece.matrix[r][c]) continue;
        const gy = piece.y + r;
        const gx = piece.x + c;
        if (gy >= 0 && gy < ROWS && gx >= 0 && gx < COLS) {
          grid[gy][gx] = piece.color;
        }
      }
    }

    // Check full rows for soft luminous vanish
    const fullRows: number[] = [];
    for (let r = 0; r < ROWS; r++) {
      if (grid[r].every((cell) => cell !== null)) {
        fullRows.push(r);
      }
    }

    if (fullRows.length > 0) {
      clearingRowsRef.current = { rows: fullRows, alpha: 1 };
    }

    const next = spawnPiece();
    if (collides(next, 0, 0)) {
      // Gentle reset without "Game Over"
      resettingRef.current = { alpha: 1 };
      setCalmNotice('Espacio renovado con calma.');
      window.setTimeout(() => setCalmNotice(null), 2600);
    } else {
      pieceRef.current = next;
    }
  }, [collides]);

  const moveHorizontal = useCallback(
    (dx: number) => {
      if (pausedRef.current || clearingRowsRef.current || resettingRef.current) return;
      if (!collides(pieceRef.current, dx, 0)) {
        pieceRef.current = { ...pieceRef.current, x: pieceRef.current.x + dx };
      }
    },
    [collides]
  );

  const rotateCurrent = useCallback(() => {
    if (pausedRef.current || clearingRowsRef.current || resettingRef.current) return;
    const rotated = rotateMatrix(pieceRef.current.matrix);
    if (!collides(pieceRef.current, 0, 0, rotated)) {
      pieceRef.current = { ...pieceRef.current, matrix: rotated };
    } else if (!collides(pieceRef.current, -1, 0, rotated)) {
      pieceRef.current = { ...pieceRef.current, x: pieceRef.current.x - 1, matrix: rotated };
    } else if (!collides(pieceRef.current, 1, 0, rotated)) {
      pieceRef.current = { ...pieceRef.current, x: pieceRef.current.x + 1, matrix: rotated };
    }
  }, [collides]);

  const softDrop = useCallback(() => {
    if (pausedRef.current || clearingRowsRef.current || resettingRef.current) return;
    if (!collides(pieceRef.current, 0, 1)) {
      pieceRef.current = { ...pieceRef.current, y: pieceRef.current.y + 1 };
      lastDropRef.current = performance.now();
    } else {
      lockPieceAndCheck();
    }
  }, [collides, lockPieceAndCheck]);

  const sereneReset = () => {
    gridRef.current = createEmptyGrid();
    pieceRef.current = spawnPiece();
    clearingRowsRef.current = null;
    resettingRef.current = null;
    lastDropRef.current = performance.now();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveHorizontal(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveHorizontal(1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        softDrop();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        rotateCurrent();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moveHorizontal, rotateCurrent, softDrop]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = 28;
    const width = COLS * cellSize;
    const height = ROWS * cellSize;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId = 0;

    const drawRoundedCell = (gx: number, gy: number, color: string, alpha = 1) => {
      const pad = 2.5;
      const x = gx * cellSize + pad;
      const y = gy * cellSize + pad;
      const s = cellSize - pad * 2;
      const r = 6;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, y, s, s, r);
      ctx.fill();

      ctx.strokeStyle = 'rgba(241, 245, 249, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now: number) => {
      // Handle slow drop
      if (!pausedRef.current && !clearingRowsRef.current && !resettingRef.current) {
        if (now - lastDropRef.current >= DROP_INTERVAL_MS) {
          lastDropRef.current = now;
          if (!collides(pieceRef.current, 0, 1)) {
            pieceRef.current = { ...pieceRef.current, y: pieceRef.current.y + 1 };
          } else {
            lockPieceAndCheck();
          }
        }
      }

      // Handle soft row clear fade
      if (clearingRowsRef.current) {
        clearingRowsRef.current.alpha -= 0.035;
        if (clearingRowsRef.current.alpha <= 0) {
          const rowsSet = new Set(clearingRowsRef.current.rows);
          const remaining = gridRef.current.filter((_, idx) => !rowsSet.has(idx));
          while (remaining.length < ROWS) {
            remaining.unshift(Array<string | null>(COLS).fill(null));
          }
          gridRef.current = remaining;
          clearingRowsRef.current = null;
        }
      }

      // Handle serene board reset fade
      if (resettingRef.current) {
        resettingRef.current.alpha -= 0.03;
        if (resettingRef.current.alpha <= 0) {
          gridRef.current = createEmptyGrid();
          pieceRef.current = spawnPiece();
          resettingRef.current = null;
          lastDropRef.current = now;
        }
      }

      // Clear background
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, width, height);

      // Subtle grid hairlines
      ctx.strokeStyle = 'rgba(202, 210, 197, 0.06)';
      ctx.lineWidth = 1;
      for (let c = 1; c < COLS; c++) {
        ctx.beginPath();
        ctx.moveTo(c * cellSize, 0);
        ctx.lineTo(c * cellSize, height);
        ctx.stroke();
      }
      for (let r = 1; r < ROWS; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * cellSize);
        ctx.lineTo(width, r * cellSize);
        ctx.stroke();
      }

      const boardAlpha = resettingRef.current ? Math.max(0, resettingRef.current.alpha) : 1;

      // Draw settled blocks
      const grid = gridRef.current;
      const clearingSet = clearingRowsRef.current
        ? new Set(clearingRowsRef.current.rows)
        : null;

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = grid[r][c];
          if (!cell) continue;
          if (clearingSet && clearingSet.has(r) && clearingRowsRef.current) {
            // Luminous sage glow while fading
            drawRoundedCell(c, r, '#CAD2C5', clearingRowsRef.current.alpha);
          } else {
            drawRoundedCell(c, r, cell, 0.88 * boardAlpha);
          }
        }
      }

      // Draw soft ghost landing guide
      if (!resettingRef.current && !clearingRowsRef.current) {
        let ghostDy = 0;
        while (!collides(pieceRef.current, 0, ghostDy + 1)) {
          ghostDy++;
        }
        const piece = pieceRef.current;
        for (let r = 0; r < piece.matrix.length; r++) {
          for (let c = 0; c < piece.matrix[r].length; c++) {
            if (!piece.matrix[r][c]) continue;
            drawRoundedCell(piece.x + c, piece.y + r + ghostDy, piece.color, 0.16);
          }
        }

        // Draw active piece
        for (let r = 0; r < piece.matrix.length; r++) {
          for (let c = 0; c < piece.matrix[r].length; c++) {
            if (!piece.matrix[r][c]) continue;
            drawRoundedCell(piece.x + c, piece.y + r, piece.color, 0.96);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [collides, lockPieceAndCheck]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#CAD2C5]/80">
          Acomodá las piezas a tu ritmo. Sin reloj, sin puntajes y sin perder.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0F172A]/60 border border-[#CAD2C5]/15 text-xs font-medium text-[#CAD2C5] flex items-center gap-1.5 hover:border-[#CAD2C5]/30 transition-colors whitespace-nowrap"
          >
            {paused ? <Play className="w-3.5 h-3.5 text-[#84A98C]" /> : <Pause className="w-3.5 h-3.5 text-[#84A98C]" />}
            <span>{paused ? 'Seguir' : 'Pausar'}</span>
          </button>
          <button
            type="button"
            onClick={sereneReset}
            className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0F172A]/60 border border-[#CAD2C5]/15 text-xs font-medium text-[#CAD2C5] flex items-center gap-1.5 hover:border-[#CAD2C5]/30 transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#84A98C]" />
            <span>Limpiar</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4">
        <div className="relative rounded-2xl overflow-hidden border border-[#CAD2C5]/15 bg-[#0F172A] p-2">
          <canvas
            ref={canvasRef}
            style={{ width: COLS * 28, height: ROWS * 28 }}
            className="block rounded-xl"
          />
          {calmNotice && (
            <div className="absolute inset-x-4 bottom-4 rounded-xl bg-[#1E293B]/90 border border-[#84A98C]/40 px-3 py-2 text-center text-xs text-[#F1F5F9]">
              {calmNotice}
            </div>
          )}
        </div>

        {/* Comfortable Android-friendly touch controls */}
        <div className="grid grid-cols-4 gap-2.5 w-full max-w-[260px]">
          <button
            type="button"
            onClick={() => moveHorizontal(-1)}
            aria-label="Mover a la izquierda"
            className="min-h-[50px] rounded-2xl bg-[#0F172A]/70 hover:bg-[#52796F]/30 active:scale-95 border border-[#CAD2C5]/15 flex items-center justify-center text-[#F1F5F9] transition-all"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={rotateCurrent}
            aria-label="Rotar pieza"
            className="min-h-[50px] rounded-2xl bg-[#0F172A]/70 hover:bg-[#52796F]/30 active:scale-95 border border-[#CAD2C5]/15 flex items-center justify-center text-[#84A98C] transition-all"
          >
            <RotateCw className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={softDrop}
            aria-label="Bajar suave"
            className="min-h-[50px] rounded-2xl bg-[#0F172A]/70 hover:bg-[#52796F]/30 active:scale-95 border border-[#CAD2C5]/15 flex items-center justify-center text-[#CAD2C5] transition-all"
          >
            <ArrowDown className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => moveHorizontal(1)}
            aria-label="Mover a la derecha"
            className="min-h-[50px] rounded-2xl bg-[#0F172A]/70 hover:bg-[#52796F]/30 active:scale-95 border border-[#CAD2C5]/15 flex items-center justify-center text-[#F1F5F9] transition-all"
          >
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
