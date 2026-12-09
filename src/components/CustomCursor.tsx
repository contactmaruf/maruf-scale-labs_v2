import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export const CustomCursor: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 360, damping: 28, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 360, damping: 28, mass: 0.45 });

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateAvailability = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    updateAvailability();
    finePointer.addEventListener('change', updateAvailability);
    reducedMotion.addEventListener('change', updateAvailability);

    return () => {
      finePointer.removeEventListener('change', updateAvailability);
      reducedMotion.removeEventListener('change', updateAvailability);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const isInteractiveElement = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          'a, button, [role="button"], input, select, textarea, label[for], [data-cursor="interactive"]'
        )
      );
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
      setIsHoveringInteractive(isInteractiveElement(e.target));
    };

    const handleMouseLeave = () => {
      setVisible(false);
      setIsHoveringInteractive(false);
      setIsPressed(false);
    };

    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;

  const ringScale = isPressed ? 0.85 : isHoveringInteractive ? 1.55 : 1;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Trailing Brand Ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: ringScale,
          borderColor: isHoveringInteractive ? '#E50914' : 'rgba(23, 23, 23, 0.38)',
          backgroundColor: isHoveringInteractive
            ? 'rgba(229, 9, 20, 0.08)'
            : 'rgba(255, 255, 255, 0)',
        }}
        transition={{
          scale: { type: 'spring', stiffness: 420, damping: 28 },
          opacity: { duration: 0.15 },
          borderColor: { duration: 0.18 },
          backgroundColor: { duration: 0.18 },
        }}
        className="w-8 h-8 rounded-full border-[1.5px]"
      />

      {/* Precision Center Accent Dot */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible ? 1 : 0,
          scale: isPressed ? 1.4 : isHoveringInteractive ? 0.65 : 1,
        }}
        transition={{
          scale: { type: 'spring', stiffness: 500, damping: 30 },
          opacity: { duration: 0.15 },
        }}
        className="w-2 h-2 rounded-full bg-[#E50914]"
      />
    </div>
  );
};
