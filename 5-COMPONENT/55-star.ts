import type { MODEL } from "../1-MODEL/index.ts";

const star: MODEL["COMPONENT"]["star"] = {
  createStar(width, height) {
    const colors = ["244,233,247", "226,169,241", "218,196,224", "255,255,255"];
    const largestQuantity = 220;
    const areaPerStar = 6500;
    const quantity = Math.round(
      Math.min(largestQuantity, (width * height) / areaPerStar),
    );

    return Array.from({ length: quantity }, () => {
      const depth = Math.random();

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.3 + depth * 1.3,
        depth,
        color: colors[Math.floor(Math.random() * colors.length)],
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 1.6,
        sparkle: depth > 0.93,
      };
    });
  },
  createShootingStar(width, height) {
    const fromLeft = Math.random() < 0.5;
    const firstX = fromLeft ? 0 : width * 0.5;

    return {
      x: firstX + Math.random() * width * 0.5,
      y: Math.random() * height * 0.4,
      speedX: (fromLeft ? 1 : -1) * (7 + Math.random() * 4),
      speedY: 3 + Math.random() * 2,
      age: 0,
      lifetime: 55 + Math.random() * 25,
    };
  },
};

export default star;
