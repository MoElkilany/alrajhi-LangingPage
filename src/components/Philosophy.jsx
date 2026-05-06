import { motion } from 'framer-motion';

const services = [
  {
    icon: 'apartment',
    title: 'التطوير العقاري',
    description: 'تصميم وتنفيذ مشاريع سكنية وتجارية متكاملة بمعايير عالمية، تجمع بين الأناقة والوظيفية.',
  },
  {
    icon: 'location_city',
    title: 'المشاريع السكنية',
    description: 'مجتمعات سكنية فاخرة توفر أسلوب حياة استثنائي للعائلات الراقية.',
  },
  {
    icon: 'store',
    title: 'المشاريع التجارية',
    description: 'مراكز تجارية ومولات في مواقع استراتيجية تلبي طموحات أعمالك.',
  },
  {
    icon: 'construction',
    title: 'إدارةالمشاريع',
    description: 'إشراف هندسي متكامل يضمن جودة التنفيذ والالتزام بالجداول.',
  },
  {
    icon: 'groups',
    title: 'الاستشارات العقارية',
    description: 'خبرة سوقية متعمقة للمساعدة في اتخاذ قرارات استثمارية مدروسة.',
  },
  {
    icon: 'home_work',
    title: 'التسويق العقاري',
    description: 'استراتيجيات تسويق متميزة تحقق نتائج تتجاوز التوقعات.',
  },
];

export default function Philosophy() {
  return (
    <section className="py-24 md:py-40 bg-primary-dark relative overflow-hidden" id="philosophy">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-dark via-primary to-primary-dark" />
        <div className="absolute inset-0 opacity-5">
          <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #c9a227 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-accent/10 border border-accent/20 rounded-full mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-accent text-sm font-semibold tracking-wider">رفاهية لا مثيل لها</span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6"
          >
            <span className="text-accent">خدماتنا</span> المتميزة
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="text-white/60 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed"
          >
            نقدم لك مجموعة متكاملة من الخدمات العقارية المتميزة التي ترتقي بتجربتك الاستثمارية إلى مستوى جديد من الأناقة والتميز.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: index * 0.15 }}
              viewport={{ once: true }}
              className="group relative overflow-hidden rounded-3xl"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary-dark border border-white/10 group-hover:border-accent/50 rounded-3xl transition-all duration-500" />
              
              <div className="relative p-8 md:p-10">
                <motion.div 
                  className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-accent to-accent-dark flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 transition-transform duration-500"
                  whileHover={{ scale: 1.1 }}
                >
                  <span className="material-symbols-outlined text-4xl text-primary-dark" style={{ fontSize: '36px' }}>
                    {service.icon}
                  </span>
                </motion.div>
                
                <h3 className="text-xl md:text-2xl font-bold text-white mb-4 group-hover:text-accent transition-colors duration-300">
                  {service.title}
                </h3>
                
                <p className="text-white/60 leading-relaxed group-hover:text-white/80 transition-colors duration-300">
                  {service.description}
                </p>
                
                <div className="mt-8 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0">
                  <span className="text-accent text-sm font-semibold">اكتشف المزيد</span>
                  <span className="material-symbols-outlined text-accent" style={{ fontSize: '18px' }}>arrow_back</span>
                </div>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
