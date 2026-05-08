import { motion } from 'framer-motion';

const footerLinks = [
  { href: '#services', label: 'خدماتنا' },
  { href: '#about-company', label: 'من نحن' },
  { href: '#app', label: 'مشاريعنا' },
  { href: '#company', label: 'قيمنا' },
  { href: '#about', label: 'المدير التنفيذي' },
  { href: '#contact', label: 'تواصل معنا' },
];

export default function Footer() {
  const baseUrl = '/public/'+import.meta.env.BASE_URL;
  return (
    <footer className="py-16 bg-primary-dark text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row justify-between items-center gap-8 mb-12"
        >
          <div className="flex items-center gap-4">
            <img
              src={`${baseUrl}logoSVG.svg`}
              alt="الراجحي للمشروعات العمرانية"
              className="h-26 w-auto brightness-0 invert"
            />
           
          </div>

          <div className="flex flex-wrap justify-center gap-6">
            {footerLinks.map((link) => (
              <a
                key={link.href}
                className="text-sm text-white/60 hover:text-accent transition-colors"
                href={link.href}
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex gap-4">
            <a
              href="https://wa.me/201002510710"
              className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/60 hover:border-accent hover:text-accent transition-colors"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                chat
              </span>
            </a>
            <a
              href="https://www.facebook.com/p/الراجحى-للمشروعات-العمرانية-100063512006792/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white/60 hover:border-accent hover:text-accent transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
          </div>
        </motion.div>

        <div className="pt-8 border-t border-white/10 text-center">
          <p className="text-white/40 text-sm">© 2026 الراجحي للمشروعات العمرانية. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
}