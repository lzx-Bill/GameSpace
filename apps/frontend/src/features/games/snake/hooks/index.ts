import { useEffect, useRef } from "react";
import { useSnakeGameStore } from "../stores";

export const useSnakeGame = () => {
  const store = useSnakeGameStore();
  const gameLoopRef = useRef<number | null>(null);

  useEffect(() => {
    if (!store.gameOver && !store.isPaused) {
      gameLoopRef.current = setInterval(() => {
        store.moveSnake();
      }, store.speed);
    }

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [store.gameOver, store.isPaused, store.speed]);

  return store;
};

import { Direction } from "../types";

export const useKeyboardControls = () => {
  const updateDirection = useSnakeGameStore(state => state.updateDirection);
  const togglePause = useSnakeGameStore(state => state.togglePause);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          e.preventDefault();
          updateDirection(Direction.UP);
          break;
        case "ArrowDown":
        case "s":
        case "S":
          e.preventDefault();
          updateDirection(Direction.DOWN);
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          e.preventDefault();
          updateDirection(Direction.LEFT);
          break;
        case "ArrowRight":
        case "d":
        case "D":
          e.preventDefault();
          updateDirection(Direction.RIGHT);
          break;
        case " ":
        case "p":
        case "P":
          e.preventDefault();
          togglePause();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [updateDirection, togglePause]);
};
