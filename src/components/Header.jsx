import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { href: '#services', label: 'خدماتنا' },
  { href: '#about-company', label: 'من نحن' },
  { href: '#app', label: 'مشاريعنا' },
  { href: '#company', label: 'قيمنا' },
  { href: '#about', label: 'المدير التنفيذي' },
  { href: '#contact', label: 'تواصل معنا' },
];

export default function Header() {
  const baseUrl = '/public/'+import.meta.env.BASE_URL;
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-500">
      <div
        className={`absolute inset-0 transition-all duration-500 ${
          scrolled
            ? 'bg-white/85 backdrop-blur-xl shadow-[0_1px_0_rgba(201,162,39,0.15),0_4px_30px_rgba(30,58,95,0.08)]'
            : 'bg-transparent'
        }`}
      />

      <div
        className={`absolute bottom-0 left-0 right-0 h-[1px] transition-opacity duration-500 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background: 'linear-gradient(to left, transparent, rgba(201,162,39,0.4), rgba(201,162,39,0.6), rgba(201,162,39,0.4), transparent)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-25 md:h-28">
          <a href="#" className="flex items-center cursor-pointer group">
            <img
              src={`${baseUrl}logoSVG.svg`}
              alt="الراجحي للمشروعات العمرانية"
              className={`h-16 md:h-20 w-auto transition-all duration-300 group-hover:opacity-90 ${
                scrolled ? '' : 'brightness-0 invert'
              }`}
            />
          </a>

          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`relative px-4 py-2 text-sm font-medium transition-colors duration-300 cursor-pointer group ${
                  scrolled
                    ? 'text-text-muted hover:text-primary'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {link.label}
                <span
                  className="absolute bottom-0 right-0 h-[2px] rounded-full bg-accent w-0 group-hover:w-full transition-all duration-300"
                />
              </a>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <a
              href="tel:+201002510710"
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-300 cursor-pointer ${
                scrolled
                  ? 'text-primary hover:bg-primary/5 border border-border hover:border-primary/20'
                  : 'text-white/80 hover:text-white hover:bg-white/10 border border-white/10 hover:border-white/20'
              }`}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>call</span>
              اتصل بنا
            </a>
            <a
              href="https://www.facebook.com/p/الراجحى-للمشروعات-العمرانية-100063512006792/"
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300 cursor-pointer ${
                scrolled
                  ? 'text-primary hover:bg-primary/5 border border-border hover:border-primary/20'
                  : 'text-white/80 hover:text-white hover:bg-white/10 border border-white/10 hover:border-white/20'
              }`}
              aria-label="فيسبوك"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a
              href="https://wa.me/201002510710"
              className="group flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl btn-accent cursor-pointer"
              style={{ boxShadow: '0 4px 15px rgba(201,162,39,0.3)' }}
            >
              <span className="material-symbols-outlined transition-transform duration-300 group-hover:scale-110" style={{ fontSize: '18px' }}>
                chat
              </span>
              واتساب
            </a>
          </div>

          <button
            className={`lg:hidden p-2 rounded-xl transition-colors duration-300 cursor-pointer ${
              scrolled ? 'text-primary hover:bg-primary/5' : 'text-white hover:bg-white/10'
            }`}
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>
              {isOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="lg:hidden overflow-hidden"
          >
            <div
              className={`${
                scrolled
                  ? 'bg-white/95 backdrop-blur-xl'
                  : 'bg-primary-dark/95 backdrop-blur-xl'
              } border-t ${scrolled ? 'border-border' : 'border-white/10'}`}
            >
              <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col gap-1">
                {navLinks.map((link, i) => (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                    className={`px-4 py-3 text-base font-medium rounded-xl transition-colors duration-200 cursor-pointer ${
                      scrolled
                        ? 'text-text-muted hover:text-primary hover:bg-primary/5'
                        : 'text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    {link.label}
                  </motion.a>
                ))}

                <div className={`my-3 h-[1px] ${scrolled ? 'bg-border' : 'bg-white/10'}`} />

                <motion.a
                  href="tel:+201002510710"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: navLinks.length * 0.05 }}
                  className={`flex items-center gap-3 px-4 py-3 text-base font-medium rounded-xl cursor-pointer ${
                    scrolled
                      ? 'text-primary hover:bg-primary/5'
                      : 'text-white hover:bg-white/10'
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>call</span>
                  اتصل بنا
                </motion.a>

                <motion.a
                  href="https://www.facebook.com/p/الراجحى-للمشروعات-العمرانية-100063512006792/"
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: (navLinks.length + 1) * 0.05 }}
                  className={`flex items-center gap-3 px-4 py-3 text-base font-medium rounded-xl cursor-pointer ${
                    scrolled
                      ? 'text-primary hover:bg-primary/5'
                      : 'text-white hover:bg-white/10'
                  }`}
                  onClick={() => setIsOpen(false)}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  فيسبوك
                </motion.a>

                <motion.a
                  href="https://wa.me/201002510710"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: (navLinks.length + 2) * 0.05 }}
                  className="flex items-center justify-center gap-2 px-5 py-3.5 text-base font-semibold rounded-xl btn-accent cursor-pointer mt-2"
                  onClick={() => setIsOpen(false)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>chat</span>
                  واتساب
                </motion.a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}