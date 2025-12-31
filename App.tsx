
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { presentationData } from './data';
import { Section, Verse } from './types';
import { 
  ChevronRight, 
  ChevronLeft, 
  Book, 
  Compass, 
  Play, 
  Pause, 
  Smartphone, 
  Download, 
  Settings, 
  Maximize2,
  X
} from 'lucide-react';

const App: React.FC = () => {
  const [isInitializing, setIsInitializing] = useState(true);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(-1);
  const [currentVerseIndex, setCurrentVerseIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [direction, setDirection] = useState(0);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  
  const touchStart = useRef<number | null>(null);

  const totalSections = presentationData.length;

  // Simulate Android Splash Screen
  useEffect(() => {
    const timer = setTimeout(() => setIsInitializing(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Handle PWA Install Prompt for Android
  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
      setShowInstallBanner(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstallBanner(false);
    }
  };

  const nextSlide = useCallback(() => {
    setDirection(1);
    if (currentSectionIndex === -1) {
      setCurrentSectionIndex(0);
      setCurrentVerseIndex(0);
      return;
    }

    const currentSection = presentationData[currentSectionIndex];
    if (currentVerseIndex < currentSection.verses.length - 1) {
      setCurrentVerseIndex(prev => prev + 1);
    } else if (currentSectionIndex < totalSections - 1) {
      setCurrentSectionIndex(prev => prev + 1);
      setCurrentVerseIndex(0);
    } else {
      setCurrentSectionIndex(-1);
      setCurrentVerseIndex(0);
    }
  }, [currentSectionIndex, currentVerseIndex, totalSections]);

  const prevSlide = useCallback(() => {
    setDirection(-1);
    if (currentSectionIndex === -1) return;

    if (currentVerseIndex > 0) {
      setCurrentVerseIndex(prev => prev - 1);
    } else if (currentSectionIndex > 0) {
      const prevSection = presentationData[currentSectionIndex - 1];
      setCurrentSectionIndex(prev => prev - 1);
      setCurrentVerseIndex(prevSection.verses.length - 1);
    } else {
      setCurrentSectionIndex(-1);
      setCurrentVerseIndex(0);
    }
  }, [currentSectionIndex, currentVerseIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStart.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const touchEnd = e.changedTouches[0].clientX;
    const diff = touchStart.current - touchEnd;
    if (Math.abs(diff) > 50) {
      if (diff > 0) nextSlide();
      else prevSlide();
    }
    touchStart.current = null;
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide]);

  useEffect(() => {
    let timer: any;
    if (isAutoPlay) {
      timer = setInterval(() => nextSlide(), 8000);
    }
    return () => clearInterval(timer);
  }, [isAutoPlay, nextSlide]);

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0,
      filter: 'blur(10px)'
    }),
    center: {
      x: 0,
      opacity: 1,
      filter: 'blur(0px)',
      transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
    },
    exit: (direction: number) => ({
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0,
      filter: 'blur(10px)',
      transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
    })
  };

  if (isInitializing) {
    return (
      <div className="h-screen w-full bg-stone-950 flex flex-col items-center justify-center p-8">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
          className="relative"
        >
          <div className="w-24 h-24 border-2 border-emerald-500/20 rounded-full flex items-center justify-center">
            <Book className="w-10 h-10 text-emerald-500" />
          </div>
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 border-t-2 border-emerald-500 rounded-full"
          />
        </motion.div>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 text-stone-500 font-mono tracking-[0.3em] text-xs uppercase"
        >
          Initializing Experience
        </motion.p>
      </div>
    );
  }

  const renderIntro = () => (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      className="relative h-screen w-full flex flex-col items-center justify-center text-center px-8 overflow-hidden"
    >
      <motion.div 
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1506318137071-a8e063b4bc04?auto=format&fit=crop&q=80&w=1600')`, opacity: 0.3 }}
      />
      <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-[2px]" />
      
      <div className="relative z-10 max-w-4xl space-y-12">
        <motion.div 
          initial={{ scale: 0 }} 
          animate={{ scale: 1 }} 
          transition={{ type: 'spring', damping: 15 }}
          className="flex justify-center"
        >
          <div className="p-6 bg-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.3)] rounded-3xl">
            <Book className="w-14 h-14 text-stone-950" />
          </div>
        </motion.div>
        
        <div className="space-y-4">
          <motion.h1 
            initial={{ y: 30, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            transition={{ delay: 0.3 }}
            className="text-5xl md:text-8xl font-serif-title font-bold leading-[1.1] tracking-tight text-stone-50"
          >
            Signs of <br />
            <span className="text-emerald-500 italic font-medium">Intellect</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            transition={{ delay: 0.5 }}
            className="text-stone-500 font-mono text-sm tracking-widest uppercase"
          >
            A Divine Presentation
          </motion.p>
        </div>

        <motion.div
           initial={{ y: 20, opacity: 0 }} 
           animate={{ y: 0, opacity: 1 }} 
           transition={{ delay: 0.7 }}
           className="flex flex-col items-center gap-6"
        >
          <button 
            onClick={nextSlide}
            className="w-full max-w-xs py-6 bg-white text-stone-950 rounded-2xl text-xl font-bold transition-all transform active:scale-95 shadow-2xl flex items-center justify-center gap-3"
          >
            Open Journey <Smartphone className="w-6 h-6" />
          </button>
          
          {showInstallBanner && (
            <button 
              onClick={handleInstall}
              className="flex items-center gap-2 text-emerald-400 font-medium hover:text-emerald-300 transition-colors"
            >
              <Download className="w-5 h-5" /> Install as Android App
            </button>
          )}
        </motion.div>
      </div>
    </motion.div>
  );

  const renderVerse = () => {
    const section = presentationData[currentSectionIndex];
    const verse = section.verses[currentVerseIndex];

    return (
      <motion.div 
        key={`${currentSectionIndex}-${currentVerseIndex}`}
        custom={direction}
        variants={slideVariants}
        initial="enter"
        animate="center"
        exit="exit"
        className="absolute inset-0 w-full h-screen overflow-hidden flex flex-col bg-stone-950"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Background */}
        <motion.div 
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.4 }}
          transition={{ duration: 2 }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${verse.image}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-stone-950/80 via-transparent to-stone-950" />

        {/* Header (Native-like) */}
        <div className="relative z-20 px-6 pt-12 pb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className={`w-2 h-10 bg-${section.color}-500 rounded-full`} />
             <div>
               <h3 className="text-white font-bold text-lg leading-none">{section.title}</h3>
               <p className="text-stone-500 text-xs font-mono mt-1">{section.subtitle}</p>
             </div>
          </div>
          <button onClick={() => setCurrentSectionIndex(-1)} className="p-3 bg-white/5 rounded-full backdrop-blur-md">
            <X className="w-5 h-5 text-stone-400" />
          </button>
        </div>

        {/* Content Area */}
        <div className="relative z-10 flex-1 px-6 md:px-12 flex flex-col justify-center gap-12 overflow-y-auto no-scrollbar pb-32">
          
          {/* English Text */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            <div className="flex items-center gap-2 text-stone-500 text-xs uppercase tracking-[0.2em] font-bold">
              <Compass className="w-4 h-4" />
              {verse.reference}
            </div>
            <p className="text-3xl md:text-5xl font-serif-title leading-[1.15] text-stone-50 drop-shadow-2xl">
              "{verse.context}"
            </p>
            {verse.subject && (
              <div className="p-5 border border-white/10 bg-white/5 rounded-3xl backdrop-blur-lg">
                <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest block mb-2">Divine Conclusion</span>
                <p className="text-stone-300 italic text-lg leading-relaxed">{verse.subject}</p>
              </div>
            )}
          </motion.div>

          {/* Urdu Card */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-emerald-950/40 backdrop-blur-2xl p-8 rounded-[3rem] border border-emerald-500/20 shadow-2xl"
          >
            <p className="font-urdu text-4xl md:text-6xl text-center leading-[2.4] text-emerald-50 dir-rtl" dir="rtl">
              {verse.urdu}
            </p>
          </motion.div>
        </div>

        {/* Navigation Bar (Android bottom-style) */}
        <div className="absolute bottom-0 left-0 w-full px-6 pb-8 pt-4 bg-gradient-to-t from-stone-950 via-stone-950 to-transparent z-50">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsAutoPlay(!isAutoPlay)}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${isAutoPlay ? 'bg-emerald-500 text-stone-950' : 'bg-stone-900 text-stone-400'}`}
              >
                {isAutoPlay ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
              </button>
              <div className="px-4 py-2 bg-stone-900 rounded-xl border border-white/5">
                <span className="text-stone-500 text-xs font-mono uppercase">
                  {currentSectionIndex + 1}.{currentVerseIndex + 1} / {section.verses.length}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={prevSlide}
                className="w-16 h-16 bg-stone-900 text-white rounded-2xl flex items-center justify-center active:scale-90 transition-transform"
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
              <button 
                onClick={nextSlide}
                className="w-20 h-16 bg-emerald-600 text-white rounded-3xl flex items-center justify-center shadow-[0_10px_30px_rgba(5,150,105,0.4)] active:scale-95 transition-transform"
              >
                <ChevronRight className="w-10 h-10" />
              </button>
            </div>
          </div>

          {/* Progress bar at bottom edge */}
          <div className="mt-6 w-full h-1 bg-stone-900 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-emerald-500 shadow-[0_0_10px_#10b981]"
              initial={{ width: 0 }}
              animate={{ width: `${((currentVerseIndex + 1) / section.verses.length) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <main className="w-full h-screen bg-stone-950 text-stone-100 overflow-hidden">
      <AnimatePresence initial={false} mode="wait" custom={direction}>
        {currentSectionIndex === -1 ? renderIntro() : renderVerse()}
      </AnimatePresence>
      
      {/* Native Side-Tap Navigation Indicator */}
      <div className="fixed left-0 top-0 w-2 h-full z-40 bg-stone-100/5 opacity-0 hover:opacity-100 transition-opacity" />
      <div className="fixed right-0 top-0 w-2 h-full z-40 bg-stone-100/5 opacity-0 hover:opacity-100 transition-opacity" />
    </main>
  );
};

export default App;
