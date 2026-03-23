import { useEffect, useRef } from "react";

export default function StarField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animFrameId;
    let stars = [];
    let nebulae = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const initStars = () => {
      stars = [];
      const count = Math.floor((window.innerWidth * window.innerHeight) / 4000);
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: Math.random() * 1.5 + 0.2,
          alpha: Math.random() * 0.7 + 0.3,
          speed: Math.random() * 0.3 + 0.05,
          twinkleSpeed: Math.random() * 0.02 + 0.005,
          twinkleOffset: Math.random() * Math.PI * 2,
          color: Math.random() > 0.8 ? "#81d4fa" : Math.random() > 0.5 ? "#e3f2fd" : "#ffffff",
        });
      }
      // Nebulae
      nebulae = [
        { x: canvas.width * 0.15, y: canvas.height * 0.3, r: 160, c: "rgba(21, 101, 192, 0.04)" },
        { x: canvas.width * 0.8, y: canvas.height * 0.7, r: 200, c: "rgba(79, 195, 247, 0.03)" },
        { x: canvas.width * 0.5, y: canvas.height * 0.15, r: 120, c: "rgba(124, 77, 255, 0.03)" },
        { x: canvas.width * 0.9, y: canvas.height * 0.2, r: 100, c: "rgba(79, 195, 247, 0.02)" },
      ];
    };

    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw nebulae
      nebulae.forEach((n) => {
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
        grad.addColorStop(0, n.c);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw stars
      t += 0.016;
      stars.forEach((s) => {
        const twinkle = Math.sin(t * s.twinkleSpeed * 60 + s.twinkleOffset);
        const alpha = s.alpha * (0.7 + 0.3 * twinkle);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.shadowBlur = s.r > 1 ? 4 : 0;
        ctx.shadowColor = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animFrameId = requestAnimationFrame(draw);
    };

    resize();
    initStars();
    draw();

    const handleResize = () => {
      resize();
      initStars();
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="starfield" />;
}
