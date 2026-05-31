import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Star } from 'lucide-react';

export const WelcomeSplash: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [animationType, setAnimationType] = useState<'luxury' | 'confetti'>('luxury');
  const [timeRemaining, setTimeRemaining] = useState(15);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);

  // High performance visual particle configuration
  useEffect(() => {
    if (!isVisible || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    interface DecorationParticle {
      x: number;
      y: number;
      size: number;
      color: string;
      shape: 'star' | 'circle' | 'rect';
      speedX: number;
      speedY: number;
      rotation: number;
      rotationSpeed: number;
      opacity: number;
    }

    const festiveColors = [
      '#C5A059', // Antique Gold
      '#E5C07B', // Shimmering Gold
      '#AA8039', // Rich Bronze Gold
      '#FFF3D1', // White Gold
      '#721c24', // Royal Mughal Maroon Accent
      '#8A5A00'  // Dark Royal Gold
    ];

    const particles: DecorationParticle[] = [];

    // Continuous burst generators
    for (let i = 0; i < 180; i++) {
      particles.push(createParticle(true));
    }

    function createParticle(initial = false): DecorationParticle {
      const size = Math.random() * 8 + (animationType === 'luxury' ? 2 : 5);
      const isStar = Math.random() < (animationType === 'luxury' ? 0.6 : 0.2);
      const isCircle = Math.random() < 0.3;
      const shape: 'star' | 'circle' | 'rect' = isStar ? 'star' : isCircle ? 'circle' : 'rect';

      return {
        x: Math.random() * width,
        y: initial ? Math.random() * -height : -20,
        size,
        color: festiveColors[Math.floor(Math.random() * festiveColors.length)],
        shape,
        speedX: Math.random() * 3 - 1.5,
        speedY: animationType === 'luxury' ? Math.random() * 2 + 1.2 : Math.random() * 4 + 2.5,
        rotation: Math.random() * 360,
        rotationSpeed: Math.random() * 5 - 2.5,
        opacity: Math.random() * 0.5 + 0.5
      };
    }

    function drawStar(cx: number, cy: number, spikes: number, outerRadius: number, innerRadius: number, fillStyle: string) {
      if (!ctx) return;
      let rot = (Math.PI / 2) * 3;
      let x = cx;
      let y = cy;
      const step = Math.PI / spikes;

      ctx.beginPath();
      ctx.moveTo(cx, cy - outerRadius);
      for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outerRadius;
        y = cy + Math.sin(rot) * outerRadius;
        ctx.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        ctx.lineTo(x, y);
        rot += step;
      }
      ctx.lineTo(cx, cy - outerRadius);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;

        if (p.shape === 'star') {
          drawStar(0, 0, 5, p.size, p.size / 2.2, p.color);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size / 2.5);
        }

        ctx.restore();

        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += p.rotationSpeed;

        if (p.y > height) {
          particles[i] = createParticle(false);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isVisible, animationType]);

  // Handle triggered celebration from custom document events
  useEffect(() => {
    const handlePrepare = () => {
      // Clean up previous interval/instance if any
      if (timerRef.current) clearInterval(timerRef.current);
      if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
      if (audioRef.current) {
        audioRef.current.pause();
      }

      // Initialize the Traditional Dulha Anthem audio stream under user gesture, muted so it is silent but unlocked
      const soundTrack = new Audio('https://res.cloudinary.com/djethfgry/video/upload/v1779477823/Dulha_House_n6iwne.mp3');
      soundTrack.loop = false;
      soundTrack.volume = 0.0;
      soundTrack.muted = true;
      audioRef.current = soundTrack;

      soundTrack.play().then(() => {
        // Successfully unlocked! We can pause it or keep it playing silently until triggered
        soundTrack.pause();
      }).catch(e => {
        console.log('Anthem preparation gesture note:', e.message);
      });
    };

    const handleTrigger = () => {
      // Pick random animation effect style
      const chosenEffect = Math.random() > 0.5 ? 'luxury' : 'confetti';
      setAnimationType(chosenEffect);
      setIsVisible(true);

      // If audio is not prepared yet, prepare it now
      if (!audioRef.current) {
        const soundTrack = new Audio('https://res.cloudinary.com/djethfgry/video/upload/v1779477823/Dulha_House_n6iwne.mp3');
        soundTrack.loop = false;
        audioRef.current = soundTrack;
      }

      const activeAudio = audioRef.current;
      activeAudio.muted = false;
      activeAudio.volume = 1.0;
      activeAudio.currentTime = 0;
      activeAudio.play().catch(e => {
        console.log('Anthem playback gesture note:', e.message);
      });

      // Reset timer countdown
      if (timerRef.current) clearInterval(timerRef.current);
      if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);

      // Strict 15-second duration timer countdown as requested by user
      let timeLeft = 15;
      setTimeRemaining(15);

      timerRef.current = window.setInterval(() => {
        timeLeft -= 1;
        setTimeRemaining(Math.max(0, timeLeft));

        // Start fading the audio beautifully in the final 1.5 seconds
        if (timeLeft <= 2 && timeLeft > 0 && audioRef.current) {
          let vol = audioRef.current.volume;
          fadeIntervalRef.current = window.setInterval(() => {
            if (audioRef.current) {
              vol = Math.max(0, vol - 0.12);
              audioRef.current.volume = vol;
            }
          }, 100);
        }

        if (timeLeft <= 0) {
          if (timerRef.current) clearInterval(timerRef.current);
          if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
          }
          setIsVisible(false);
        }
      }, 1000);
    };

    const handleCancel = () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (timerRef.current) clearInterval(timerRef.current);
      if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
      setIsVisible(false);
    };

    window.addEventListener('dh-prepare-welcome-celebration', handlePrepare);
    window.addEventListener('dh-trigger-welcome-celebration', handleTrigger);
    window.addEventListener('dh-cancel-welcome-celebration', handleCancel);

    return () => {
      window.removeEventListener('dh-prepare-welcome-celebration', handlePrepare);
      window.removeEventListener('dh-trigger-welcome-celebration', handleTrigger);
      window.removeEventListener('dh-cancel-welcome-celebration', handleCancel);
      if (timerRef.current) clearInterval(timerRef.current);
      if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
    };
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          id="welcome-celebration-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden flex flex-col items-center justify-center text-center px-4"
        >
          {/* Subtle dark layout darkening to let visual animations pop safely */}
          <div className="absolute inset-0 bg-[#0A0A0A]/25 backdrop-blur-[1px] pointer-events-none" />

          {/* Core interactive HTML5 rendering engine canvas */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 pointer-events-none z-10"
            id="celebration-canvas"
          />

          {/* Center typography cards which display as overlay on back screen */}
          <motion.div 
            initial={{ scale: 0.9, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative z-20 max-w-md bg-neutral-900/90 border border-[#C5A059]/40 p-6 md:p-8 rounded shadow-[0_0_40px_rgba(197,160,89,0.25)] space-y-4 backdrop-blur-md text-center pointer-events-none"
            id="celebration-card-wrapper"
          >
            <div className="flex justify-center mb-1">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C5A059] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#C5A059]"></span>
              </span>
            </div>

            <span className="text-[9px] font-mono uppercase tracking-[0.35em] text-[#C5A059] font-bold block">
              ♛ Established 1974 ♛
            </span>

            <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-[#E5C07B] tracking-wider uppercase">
              {animationType === 'luxury' ? 'Royal Welcome' : 'Mughal Tribute'}
            </h2>

            <p className="text-xs text-neutral-200 font-serif leading-relaxed px-1">
              {animationType === 'luxury' 
                ? 'Thank you for registering. Celebrating your prestigious presence in the Dulha House e-boutique catalog.'
                : 'Celebration cascade in honor of your premium registration. Your VIP credentials have been successfully registered!'
              }
            </p>

            <div className="w-12 h-[1px] bg-[#C5A059] mx-auto" />

            <div className="flex justify-center items-center gap-1 text-[10px] font-mono tracking-widest uppercase text-neutral-400">
              <Sparkles size={11} className="text-[#C5A059] animate-spin" style={{ animationDuration: '6s' }} />
              Playing traditional Dulha anthem ({timeRemaining}s Left)
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
