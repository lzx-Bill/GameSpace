import { useEffect, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";

export const ParticleBackground = () => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initParticlesEngine(loadSlim).then(() => setReady(true));
  }, []);

  if (!ready) return null;

  return (
    <Particles
      id="tsparticles"
      options={{
        background: {
          color: "#0b0f1a"
        },
        fpsLimit: 60,
        particles: {
          color: { value: "#7c5cff" },
          links: {
            enable: true,
            color: "#7c5cff",
            distance: 120,
            opacity: 0.3
          },
          move: { enable: true, speed: 1 },
          number: { value: 60 },
          opacity: { value: 0.5 },
          size: { value: { min: 1, max: 3 } }
        }
      }}
      className="fixed inset-0 -z-10"
    />
  );
};
