import { motion } from "framer-motion";
import { useEffect } from "react";

interface GameOverModalProps {
  endReason: string;
  onClose: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  endReason,
  onClose
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 1000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getEndReasonText = () => {
    switch (endReason) {
      case "WALL_COLLISION": return "撞墙了！";
      case "SELF_COLLISION": return "咬到自己了！";
      case "MANUAL_QUIT": return "手动退出";
      default: return "游戏结束";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none"
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ type: "spring", damping: 20 }}
        className="bg-gradient-to-br from-red-500/90 to-pink-500/90 backdrop-blur-md rounded-2xl px-12 py-8 border-2 border-red-400/50 shadow-[0_0_60px_rgba(255,0,0,0.5)]"
      >
        <h2 className="text-5xl font-bold text-white text-center drop-shadow-lg">
          {getEndReasonText()}
        </h2>
      </motion.div>
    </motion.div>
  );
};
