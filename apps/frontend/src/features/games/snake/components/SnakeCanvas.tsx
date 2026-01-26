import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useSnakeGameStore } from "../stores";

interface SnakeCanvasProps {
  gridSize: number;
}

export const SnakeCanvas: React.FC<SnakeCanvasProps> = ({ gridSize }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { snake, food } = useSnakeGameStore();

  // 根据地图大小动态调整单元格大小，让画布尽可能大
  const cellSize = gridSize <= 15 ? 40 : gridSize <= 20 ? 35 : gridSize <= 25 ? 30 : 25;
  const canvasSize = gridSize * cellSize;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 清空画布
    ctx.fillStyle = "#0a0e27";
    ctx.fillRect(0, 0, canvasSize, canvasSize);

    // 绘制网格
    ctx.strokeStyle = "#1a1f3a";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= gridSize; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellSize, 0);
      ctx.lineTo(i * cellSize, canvasSize);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(0, i * cellSize);
      ctx.lineTo(canvasSize, i * cellSize);
      ctx.stroke();
    }

    // 绘制蛇
    snake.forEach((segment, index) => {
      const gradient = ctx.createRadialGradient(
        segment.x * cellSize + cellSize / 2,
        segment.y * cellSize + cellSize / 2,
        0,
        segment.x * cellSize + cellSize / 2,
        segment.y * cellSize + cellSize / 2,
        cellSize / 2
      );

      if (index === 0) {
        // 蛇头 - 明亮的青色
        gradient.addColorStop(0, "#00ffff");
        gradient.addColorStop(1, "#00cccc");
      } else {
        // 蛇身 - 渐变青色
        const opacity = 1 - (index / snake.length) * 0.5;
        gradient.addColorStop(0, `rgba(0, 200, 255, ${opacity})`);
        gradient.addColorStop(1, `rgba(0, 150, 200, ${opacity})`);
      }

      ctx.fillStyle = gradient;
      ctx.fillRect(
        segment.x * cellSize + 1,
        segment.y * cellSize + 1,
        cellSize - 2,
        cellSize - 2
      );

      // 蛇头添加发光效果
      if (index === 0) {
        ctx.shadowColor = "#00ffff";
        ctx.shadowBlur = 15;
        ctx.fillStyle = "#00ffff";
        ctx.fillRect(
          segment.x * cellSize + 1,
          segment.y * cellSize + 1,
          cellSize - 2,
          cellSize - 2
        );
        ctx.shadowBlur = 0;
      }
    });

    // 绘制食物 - 脉动效果
    const time = Date.now() / 200;
    const pulse = Math.sin(time) * 0.2 + 0.8;
    
    const foodGradient = ctx.createRadialGradient(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      0,
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      cellSize / 2 * pulse
    );
    
    foodGradient.addColorStop(0, "#ff00ff");
    foodGradient.addColorStop(0.5, "#ff0088");
    foodGradient.addColorStop(1, "transparent");

    ctx.shadowColor = "#ff00ff";
    ctx.shadowBlur = 20;
    ctx.fillStyle = foodGradient;
    ctx.beginPath();
    ctx.arc(
      food.x * cellSize + cellSize / 2,
      food.y * cellSize + cellSize / 2,
      (cellSize / 2 - 2) * pulse,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;
  }, [snake, food, gridSize, cellSize, canvasSize]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative rounded-lg overflow-hidden border-2 border-cyan-500/30 shadow-[0_0_30px_rgba(0,255,255,0.3)]"
    >
      <canvas
        ref={canvasRef}
        width={canvasSize}
        height={canvasSize}
        className="block"
      />
    </motion.div>
  );
};
