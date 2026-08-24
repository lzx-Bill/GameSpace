import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useTetrisGameStore } from "../stores";
import { Position } from "../types";
import "../styles.css";

interface TetrisCanvasProps {
  boardWidth: number;
  boardHeight: number;
}

export const TetrisCanvas: React.FC<TetrisCanvasProps> = ({ boardWidth, boardHeight }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { board, currentPiece, currentPosition, gameOver, isPlaying, combo, maxCombo, tSpins } = useTetrisGameStore();
  const [comboDisplay, setComboDisplay] = useState<number | null>(null);
  const [tSpinDisplay, setTSpinDisplay] = useState<boolean>(false);

  const cellSize = 26;
  const canvasWidth = boardWidth * cellSize;
  const canvasHeight = boardHeight * cellSize;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#0a0e27";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.strokeStyle = "#1a1f3a";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= boardWidth; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvasHeight);
      ctx.stroke();
    }
    for (let i = 0; i <= boardHeight; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvasWidth, i * cellSize);
      ctx.stroke();
    }

    for (let y = 0; y < boardHeight; y++) {
      for (let x = 0; x < boardWidth; x++) {
        const cell = board[y][x];
        if (cell) {
          ctx.fillStyle = cell;
          ctx.fillRect(x * cellSize + 1, y * cellSize + 1, cellSize - 2, cellSize - 2);

          ctx.shadowColor = cell;
          ctx.shadowBlur = 10;
          ctx.fillRect(x * cellSize + 1, y * cellSize + 1, cellSize - 2, cellSize - 2);
          ctx.shadowBlur = 0;
        }
      }
    }

    if (currentPiece && currentPosition) {
      currentPiece.shape.forEach((row, y) => {
        row.forEach((cell, x) => {
          if (cell) {
            const drawX = (currentPosition.x + x) * cellSize;
            const drawY = (currentPosition.y + y) * cellSize;

            ctx.fillStyle = currentPiece.color;
            ctx.fillRect(drawX + 1, drawY + 1, cellSize - 2, cellSize - 2);

            ctx.shadowColor = currentPiece.color;
            ctx.shadowBlur = 15;
            ctx.fillRect(drawX + 1, drawY + 1, cellSize - 2, cellSize - 2);
            ctx.shadowBlur = 0;
          }
        });
      });
    }

    if (gameOver) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      ctx.fillStyle = "#ff0000";
      ctx.font = "bold 36px Arial";
      ctx.textAlign = "center";
      ctx.fillText("GAME OVER", canvasWidth / 2, canvasHeight / 2);

      ctx.fillStyle = "#ffffff";
      ctx.font = "20px Arial";
      ctx.fillText("Press SPACE to restart", canvasWidth / 2, canvasHeight / 2 + 40);
    } else if (!isPlaying) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      ctx.fillStyle = "#00ffff";
      ctx.font = "bold 32px Arial";
      ctx.textAlign = "center";
      ctx.fillText("TETRIS", canvasWidth / 2, canvasHeight / 2 - 20);

      ctx.fillStyle = "#ffffff";
      ctx.font = "18px Arial";
      ctx.fillText("点击下方按钮开始", canvasWidth / 2, canvasHeight / 2 + 20);
    }
  }, [board, currentPiece, currentPosition, gameOver, isPlaying, boardWidth, boardHeight, canvasWidth, canvasHeight, cellSize]);

  useEffect(() => {
    if (combo > 0 && combo !== maxCombo) {
      setComboDisplay(combo);
      const timer = setTimeout(() => setComboDisplay(null), 1000);
      return () => clearTimeout(timer);
    }
  }, [combo, maxCombo]);

  useEffect(() => {
    if (tSpins > 0) {
      setTSpinDisplay(true);
      const timer = setTimeout(() => setTSpinDisplay(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [tSpins]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative rounded-lg overflow-hidden border-2 border-cyan-500/30 shadow-[0_0_30px_rgba(0,255,255,0.3)]"
    >
      <canvas
        ref={canvasRef}
        width={canvasWidth}
        height={canvasHeight}
        className="block w-full h-auto"
      />
      {comboDisplay !== null && (
        <div className="combo-indicator">
          {comboDisplay > 1 ? `${comboDisplay}x COMBO!` : "COMBO!"}
        </div>
      )}
      {tSpinDisplay && (
        <div className="t-spin-indicator">T-SPIN!</div>
      )}
    </motion.div>
  );
};
