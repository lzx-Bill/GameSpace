import { useEffect, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import { useThemeStore } from "../stores/themeStore";

export const ParticleBackground = () => {
  const [ready, setReady] = useState(false);
  const { theme } = useThemeStore();
  const isDark = theme === "dark";

  useEffect(() => {
    initParticlesEngine(loadSlim).then(() => setReady(true));
  }, []);

  if (!ready) return null;

  return (
    <Particles
      key={theme}
      id="tsparticles"
      options={{
        background: {
          color: isDark ? "#0b0f1a" : "#f8fafc"
        },
        fpsLimit: 60,
        particles: {
          color: { value: isDark ? "#7c5cff" : "#6366f1" },
          links: {
            enable: true,
            color: isDark ? "#7c5cff" : "#818cf8",
            distance: 120,
            opacity: isDark ? 0.3 : 0.25
          },
          move: { enable: true, speed: 0.8 },
          number: { value: 50 },
          opacity: { value: isDark ? 0.5 : 0.35 },
          size: { value: { min: 1, max: 3 } }
        }
      }}
      className="fixed inset-0 -z-10 transition-opacity duration-500"
    />
  );
};
