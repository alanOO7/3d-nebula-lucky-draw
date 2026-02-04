
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Participant, Point3D } from '../types';

interface LotterySphereProps {
  participants: Participant[];
  isSpinning: boolean;
  onWin: (winner: Participant) => void;
  primaryColor: string;
}

const LotterySphere: React.FC<LotterySphereProps> = ({ participants, isSpinning, onWin, primaryColor }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>(0);
  const rotationRef = useRef({ x: 0, y: 0 });
  const speedRef = useRef({ x: 0.003, y: 0.003 });
  
  const [points, setPoints] = useState<({ p: Point3D; id: string; name: string })[]>([]);

  useEffect(() => {
    const num = participants.length;
    if (num === 0) {
      setPoints([]);
      return;
    }
    const phi = Math.PI * (3 - Math.sqrt(5));
    const newPoints = participants.map((participant, i) => {
      const y = 1 - (i / (num - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = phi * i;
      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius;
      return {
        id: participant.id,
        name: participant.name,
        p: { x, y, z, s: 1, alpha: 1 }
      };
    });
    setPoints(newPoints);
  }, [participants]);

  useEffect(() => {
    if (isSpinning) {
      speedRef.current = { x: 0.18, y: 0.14 };
    } else {
      speedRef.current = { x: 0.004, y: 0.004 };
    }
  }, [isSpinning]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) * 0.75;

    rotationRef.current.x += speedRef.current.x;
    rotationRef.current.y += speedRef.current.y;

    const cosX = Math.cos(rotationRef.current.x);
    const sinX = Math.sin(rotationRef.current.x);
    const cosY = Math.cos(rotationRef.current.y);
    const sinY = Math.sin(rotationRef.current.y);

    const renderedPoints = points.map(item => {
      let { x, y, z } = item.p;
      let y1 = y * cosX - z * sinX;
      let z1 = z * cosX + y * sinX;
      let x1 = x * cosY + z1 * sinY;
      let z2 = z1 * cosY - x * sinY;
      const scale = 350 / (350 - z2 * radius);
      const px = x1 * radius * scale + centerX;
      const py = y1 * radius * scale + centerY;
      return { ...item, px, py, pz: z2, scale, opacity: (z2 + 1) / 2 };
    });

    renderedPoints.sort((a, b) => a.pz - b.pz);

    renderedPoints.forEach(p => {
      const fontSize = Math.max(10, 16 * p.scale); // Slightly larger font
      ctx.font = `bold ${fontSize}px "PingFang SC", sans-serif`;
      
      const alpha = 0.1 + p.opacity * 0.9;
      
      if (isSpinning) {
        // High intensity blur for motion effect
        ctx.shadowBlur = 20 * p.scale;
        ctx.shadowColor = primaryColor;
        ctx.fillStyle = '#fff';
        ctx.globalAlpha = alpha * 0.8;
      } else {
        // Neon glow effect when static
        ctx.shadowBlur = 10 * p.scale;
        ctx.shadowColor = primaryColor;
        ctx.fillStyle = primaryColor;
        // Lighter color for front items
        if (p.pz > 0) ctx.fillStyle = '#fff'; 
        ctx.globalAlpha = alpha;
      }
      
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.name, p.px, p.py);
      ctx.globalAlpha = 1.0; 
    });

    animationRef.current = requestAnimationFrame(draw);
  }, [points, isSpinning, primaryColor]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        canvasRef.current.width = containerRef.current.clientWidth;
        canvasRef.current.height = containerRef.current.clientHeight;
      }
    };
    window.addEventListener('resize', handleResize);
    handleResize();
    animationRef.current = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [draw]);

  return (
    <div ref={containerRef} className="w-full h-full relative cursor-default overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full" />
      
      {/* Central Holo Glow */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
         <div className="w-[40%] h-[40%] rounded-full bg-radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%) blur-3xl"></div>
      </div>

      {isSpinning && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-[35rem] h-[35rem] rounded-full animate-ping opacity-20 border-2" style={{ borderColor: primaryColor }}></div>
          <div className="absolute w-[28rem] h-[28rem] rounded-full border border-dashed animate-spin-slow opacity-30" style={{ borderColor: primaryColor, animationDuration: '3s' }}></div>
        </div>
      )}
    </div>
  );
};

export default LotterySphere;
