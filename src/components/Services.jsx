import { motion } from 'framer-motion';

const PropertyIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
    <polyline points="9,22 9,12 15,12 15,22"/>
  </svg>
);

const InvestmentIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="1" x2="12" y2="23"/>
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
  </svg>
);

const ManagementIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

const ConsultingIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const ValuationIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
    <polyline points="3.27,6.96 12,12.01 20.73,6.96"/>
    <line x1="12" y1="22.08" x2="12" y2="12"/>
  </svg>
);

const SupportIcon = () => (
  <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
);

const services = [
  {
    id: 1,
    icon: <PropertyIcon />,
    title: 'تطوير عقاري',
    description: 'نقوم بتطوير مشاريع سكنية وتجارية متكاملة تجمع بين الجودة العالية والتصميم العصري',
  },
  {
    id: 2,
    icon: <InvestmentIcon />,
    title: 'استثمار عقاري',
    description: 'نقدم استشارات استثمارية متخصصة لتحقيق أعلى عوائد على المدى الطويل',
  },
  {
    id: 3,
    icon: <ManagementIcon />,
    title: 'إدارة العقارات',
    description: 'إدارة شاملة للعقارات تضمن الحفاظ على قيمة الممتلكات وتضاعف العائد',
  },
  {
    id: 4,
    icon: <ConsultingIcon />,
    title: 'استشارات عقارية',
    description: 'خبرة متعمقة في سوق العقارات لتوجيهك نحو القرارات الأمثل',
  },
  {
    id: 5,
    icon: <ValuationIcon />,
    title: 'تقييم عقاري',
    description: 'تقييم دقيق ومهني للعقارات بناءً على معايير السوق الحالية والبيانات المحلية',
  },
  {
    id: 6,
    icon: <SupportIcon />,
    title: 'دعم قانوني',
    description: 'مساعدة قانونية متكاملة في جميع إجراءات البيع والشراء والتوثيق',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
};

export default function Services() {
  return (
    <section className="py-24 md:py-32 relative overflow-hidden" id="services">
      <div className="absolute inset-0 section-pattern opacity-50"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-surface via-surface to-primary/5"></div>
      <div className="absolute top-20 right-10 w-72 h-72 bg-accent/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 left-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl"></div>

      <div className="relative max-w-7xl mx-auto px-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block px-5 py-2 bg-accent/10 text-accent text-sm font-semibold tracking-wider rounded-full mb-6">
            خدماتنا
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-primary mb-6">
            نوفر لك أفضل <span className="text-gradient">الخدمات العقارية</span>
          </h2>
          <p className="text-xl text-text-muted max-w-3xl mx-auto leading-relaxed">
            نوفر لك مجموعة شاملة من الخدمات العقارية المصممة لتلبية جميع احتياجاتك تحت سقف واحد
          </p>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {services.map((service) => (
            <motion.div
              key={service.id}
              variants={itemVariants}
              className="group relative"
            >
              <div className="relative p-8 rounded-2xl bg-white/60 backdrop-blur-xl border border-white/40 shadow-lg transition-all duration-500 group-hover:shadow-2xl group-hover:border-accent/30 h-full">
                
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-accent/0 via-accent/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="relative mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-lg group-hover:scale-110 group-hover:shadow-xl transition-all duration-300">
                    {service.icon}
                  </div>
                </div>

                <div className="relative">
                  <h3 className="text-xl font-bold text-primary mb-3 group-hover:text-accent transition-colors duration-300">
                    {service.title}
                  </h3>
                  <p className="text-text-muted leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="absolute top-4 left-4 w-12 h-12 border-t-2 border-l-2 border-accent/20 rounded-tl-xl"></div>
                <div className="absolute bottom-4 right-4 w-12 h-12 border-b-2 border-r-2 border-primary/20 rounded-br-xl"></div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <a 
            href="#contact"
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary to-primary-dark text-white font-semibold rounded-xl hover:shadow-2xl hover:shadow-primary/30 transition-all duration-300 hover:-translate-y-1"
          >
            اكتشف المزيد من الخدمات
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12,5 19,12 12,19"/>
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
}