import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';

import heroPoster from '../assets/hero-building.jpg';

const HERO_VIDEOS = [
  { src: 'hero-video-1.mp4', poster: heroPoster },
  { src: 'hero-video-2.mp4', poster: heroPoster },
  { src: 'hero-video-3.mp4', poster: heroPoster },
];

const CROSSFADE_MS = 1200;

const STATS = [
  { value: '18+', label: 'سنة خبرة', icon: 'calendar_today' },
  { value: '150+', label: 'مشروع منجز', icon: 'apartment' },
  { value: '1000+', label: 'وحدة سكنية', icon: 'home' },
];

export default function Hero() {
  const baseUrl = '/public/'+import.meta.env.BASE_URL;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const currentVideoRef = useRef(null);
  const nextVideoRef = useRef(null);

  const handleCurrentVideoEnded = useCallback(() => {
    const next = (currentIndex + 1) % HERO_VIDEOS.length;
    setNextIndex(next);
    setIsTransitioning(true);
  }, [currentIndex]);

  const handleNextVideoEnded = useCallback(() => {
    setCurrentIndex(nextIndex);
    setIsTransitioning(false);
  }, [nextIndex]);

  const handleNextVideoCanPlay = useCallback(() => {
    if (nextVideoRef.current) {
      nextVideoRef.current.play().catch(() => {});
    }
  }, []);

  return (
    <header className="relative w-full min-h-screen flex items-center justify-center overflow-hidden">
      <video
        ref={currentVideoRef}
        key={HERO_VIDEOS[currentIndex].src}
        className="absolute inset-0 w-full h-full object-cover transition-opacity"
        style={{ opacity: isTransitioning ? 0 : 1, transitionDuration: `${CROSSFADE_MS}ms` }}
        autoPlay
        muted
        playsInline
        onEnded={handleCurrentVideoEnded}
        poster={HERO_VIDEOS[currentIndex].poster}
      >
        <source src={`${baseUrl}${HERO_VIDEOS[currentIndex].src}`} type="video/mp4" />
      </video>

      {isTransitioning && (
        <video
          ref={nextVideoRef}
          key={HERO_VIDEOS[nextIndex].src}
          className="absolute inset-0 w-full h-full object-cover transition-opacity"
          style={{ opacity: 1, transitionDuration: `${CROSSFADE_MS}ms` }}
          autoPlay
          muted
          playsInline
          onEnded={handleNextVideoEnded}
          onCanPlay={handleNextVideoCanPlay}
          poster={HERO_VIDEOS[nextIndex].poster}
        >
          <source src={`${baseUrl}${HERO_VIDEOS[nextIndex].src}`} type="video/mp4" />
        </video>
      )}

      <div className="absolute inset-0 bg-gradient-to-b from-primary-dark/95 via-primary-dark/75 to-primary-dark/95" />

      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #c9a227 1px, transparent 0)`,
          backgroundSize: '32px 32px'
        }}
      />

      <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-primary-dark to-transparent" />
      <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-primary-dark to-transparent" />

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/[0.07] rounded-full blur-[120px]" />

      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {HERO_VIDEOS.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setCurrentIndex(i);
              setIsTransitioning(false);
            }}
            className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
              i === currentIndex && !isTransitioning
                ? 'bg-accent w-10'
                : i === nextIndex && isTransitioning
                  ? 'bg-accent/60 w-6'
                  : 'bg-white/30 hover:bg-white/50 w-6'
            }`}
            aria-label={`Go to video ${i + 1}`}
          />
        ))}
      </div>

      <div className="relative z-10 text-center px-6 max-w-6xl mx-auto font-cairo">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          className="mb-10"
        >
          
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white mb-4 leading-tight"
        >
          الراجحي للمشروعات العمرانية
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: [0.4, 0, 0.2, 1] }}
          className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-light text-accent mb-8 px-4"
        >
          نبني مستقبلك على أرض الواقع
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="w-24 h-[2px] bg-gradient-to-r from-transparent via-accent to-transparent mx-auto mb-10"
        />

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6, ease: [0.4, 0, 0.2, 1] }}
          className="text-base sm:text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-14 leading-relaxed px-4"
        >
          رائدون في التطوير العقاري المصري، نصمم مشاريع سكنية وتجارية تجمع بين الابتكار والجودة والإتقان
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.75, ease: [0.4, 0, 0.2, 1] }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20"
        >
          <a
            href="#companies"
            className="group px-12 py-4 bg-accent text-primary-dark font-bold rounded-lg transition-all duration-300 hover:shadow-[0_0_60px_rgba(201,162,39,0.35)] flex items-center gap-3 cursor-pointer"
          >
            اكتشف مشاريعنا
            <span className="material-symbols-outlined transition-transform group-hover:-translate-x-1" style={{ fontSize: '20px' }}>
              arrow_back
            </span>
          </a>
          <a
            href="#contact"
            className="px-12 py-4 border border-white/20 text-white font-medium rounded-lg transition-all duration-300 hover:bg-white/10 hover:border-white/40 cursor-pointer"
          >
            تواصل معنا
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 1 }}
          className="grid grid-cols-3 gap-6 md:gap-10 max-w-3xl mx-auto"
        >
          {STATS.map((stat, i) => (
            <div key={stat.value} className="text-center group">
              <span className="material-symbols-outlined text-accent/40 text-2xl mb-3 block" style={{ fontSize: '28px' }}>
                {stat.icon}
              </span>
              <div className="text-3xl md:text-5xl font-black text-white mb-2">{stat.value}</div>
              <div className="text-xs md:text-sm text-white/40 font-medium tracking-wide">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="w-5 h-9 border border-white/20 rounded-full flex justify-center pt-1.5"
        >
          <div className="w-1 h-2.5 bg-accent/70 rounded-full" />
        </motion.div>
      </motion.div>
    </header>
  );
}