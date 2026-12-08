import React, { useEffect, useRef } from 'react';

import { createPortfolioGlyphField } from './portfolioGlyphField';

export function PortfolioPointerField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const home = canvas?.parentElement;
    const context = canvas?.getContext('2d');
    if (!canvas || !home || !context) return;

    const field = createPortfolioGlyphField(canvas, context);
    const motion = window.matchMedia(
      '(prefers-reduced-motion: no-preference) and (any-hover: hover) and (any-pointer: fine)'
    );
    let frame = 0;
    let startedAt = 0;
    let lastDraw = 0;
    let targetX = 0;
    let targetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetWeight = 0;
    let pointerWeight = 0;

    const draw = (now: number) => {
      const unsettled =
        Math.abs(targetX - pointerX) + Math.abs(targetY - pointerY) > 0.5 ||
        Math.abs(targetWeight - pointerWeight) > 0.01;
      if (field.waving || unsettled || now - lastDraw >= 48) {
        const { left, top } = canvas.getBoundingClientRect();
        const remaining = Math.exp(-Math.max(now - lastDraw, 0) / 82);
        pointerX = targetX + (pointerX - targetX) * remaining;
        pointerY = targetY + (pointerY - targetY) * remaining;
        pointerWeight = targetWeight + (pointerWeight - targetWeight) * remaining;
        if (pointerWeight < 0.01) pointerWeight = 0;
        field.draw(now, now - startedAt, pointerX - left, pointerY - top, pointerWeight);
        lastDraw = now;
      }
      frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      field.resize(canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio);
      if (!motion.matches) field.draw(0, 0, 0, 0, 0);
    };

    const leave = () => {
      targetWeight = 0;
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        leave();
        return;
      }
      targetX = event.clientX;
      targetY = event.clientY;
      if (pointerWeight === 0) {
        pointerX = targetX;
        pointerY = targetY;
      }
      targetWeight = 1;
    };

    const playWave = (event: AnimationEvent) => {
      // Rewinding a finished CSS animation can emit animationend at the start of the stroke.
      if (event.elapsedTime === 0) return;
      const stroke = event.target;
      if (!(stroke instanceof SVGElement) || !stroke.hasAttribute('data-portfolio-wave-source')) return;
      const logo = stroke.ownerSVGElement;
      if (!logo) return;

      const marker = logo.getBoundingClientRect();
      const bounds = canvas.getBoundingClientRect();
      field.burst(
        marker.left + marker.width / 2 - bounds.left,
        marker.top + marker.height / 2 - bounds.top,
        performance.now()
      );
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      home.removeEventListener('pointermove', move);
      home.removeEventListener('pointerleave', leave);
      home.removeEventListener('animationend', playWave);
      targetX = pointerX;
      targetY = pointerY;
      targetWeight = 0;
      pointerWeight = 0;
      field.clearWave();
    };

    const syncMotion = () => {
      stop();
      if (!motion.matches) {
        field.draw(0, 0, 0, 0, 0);
        return;
      }
      startedAt = lastDraw = performance.now();
      home.addEventListener('pointermove', move, { passive: true });
      home.addEventListener('pointerleave', leave);
      home.addEventListener('animationend', playWave);
      field.draw(startedAt, 0, 0, 0, 0);
      frame = requestAnimationFrame(draw);
    };

    resize();
    syncMotion();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    motion.addEventListener('change', syncMotion);
    return () => {
      observer.disconnect();
      motion.removeEventListener('change', syncMotion);
      stop();
    };
  }, []);

  return <canvas ref={canvasRef} className="portfolio-glyph-field" aria-hidden="true" />;
}
