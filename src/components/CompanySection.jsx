import { motion } from 'framer-motion';

const strengths = [
  {
    icon: 'verified',
    title: 'جودة بلا مساومة',
    description: 'كل مشروع يخضع لأعلى معايير الجودة والإتقان، من التصميم الأولي وحتى التسليم النهائي.',
  },
  {
    icon: 'location_on',
    title: 'مواقع استراتيجية',
    description: 'اختيار مواقع متميزة بعناية فائقة تضمن سهولة الوصول والقيمة الاستثمارية المستدامة.',
  },
  {
    icon: 'architecture',
    title: 'تصميم عصري',
    description: 'معمار عصري يستلهم أحدث الاتجاهات العالمية مع مراعاة احتياجات السوق المحلي وتطلعات عملائنا.',
  },
  {
    icon: 'trending_up',
    title: 'قيمة استثمارية',
    description: 'مشاريع تحافظ على رأس المال وتحقق عوائد مستدامة على المدى الطويل، لأن استثمارك يستحق الأفضل.',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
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

export default function CompanySection() {
  return (
    <section className="py-24 md:py-32 bg-white" id="company">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block px-5 py-2 bg-accent/10 text-accent text-sm font-semibold tracking-wider rounded-full mb-6">
            شركتنا
          </span>

          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold text-primary mb-6"
          >
            نبني مجتمعات تليق <span className="text-gradient">بمستقبلك</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-text-muted text-lg md:text-xl max-w-3xl mx-auto leading-relaxed"
          >
            شركة الراجحي للمشروعات العمرانية — من الأسماء الراسخة في التطوير العقاري المصري.
            نقدم مشاريع سكنية وتجارية متكاملة تجمع بين الابتكار في التصميم وجودة التنفيذ والالتزام التام بمواعيد التسليم.
          </motion.p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          {strengths.map((strength, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              className="group relative"
            >
              <div className="relative p-8 rounded-2xl bg-surface-dark border border-border hover:border-accent/30 transition-all duration-500 hover:shadow-xl h-full">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-accent/0 via-accent/5 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-primary-dark text-white shadow-lg mb-6 group-hover:scale-110 transition-transform duration-300">
                    <span className="material-symbols-outlined" style={{ fontSize: '28px' }}>
                      {strength.icon}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-primary mb-3 group-hover:text-accent transition-colors duration-300">
                    {strength.title}
                  </h3>

                  <p className="text-text-muted leading-relaxed">
                    {strength.description}
                  </p>
                </div>

                <div className="absolute top-4 left-4 w-10 h-10 border-t-2 border-l-2 border-accent/20 rounded-tl-xl" />
                <div className="absolute bottom-4 right-4 w-10 h-10 border-b-2 border-r-2 border-primary/20 rounded-br-xl" />
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <div className="inline-block p-8 rounded-2xl bg-gradient-to-r from-primary to-primary-dark text-white">
            <p className="text-lg md:text-xl leading-relaxed max-w-2xl">
              مع الراجحي، أنت لا تستثمر في عقار فحسب — بل تختار شريكاً يضع ثقتك وراحتك فوق كل اعتبار.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}