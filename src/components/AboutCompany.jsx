import { motion } from 'framer-motion';

import heroPoster from '../assets/hero-building.jpg';

const stats = [
  { value: '2009', label: 'عام التأسيس', suffix: '' },
  { value: '18+', label: 'سنة خبرة', suffix: '' },
  { value: '150+', label: 'مشروع منجز', suffix: '' },
  { value: '1000', label: 'عميل سعيد', suffix: '+' },
];

const values = [
  {
    icon: 'workspace_premium',
    title: 'جودة لا مثيل لها',
    description: 'نلتزم بأعلى معايير الجودة في كل مرحلة من مراحل التطوير',
  },
  {
    icon: 'schedule',
    title: 'تسليم في الوقت',
    description: 'نضمن التسليم في الموعد المحدد دون المساس بالجودة',
  },
  {
    icon: 'home_work',
    title: 'ابتكار مستمر',
    description: 'نستخدم أحدث التقنيات والتصاميم في مشاريعنا',
  },
  {
    icon: 'handshake',
    title: 'ثقة عملائنا',
    description: 'نبنى علاقات طويلة الأمد مع عملائنا',
  },
];

export default function AboutCompany() {
  const baseUrl = '/public/'+import.meta.env.BASE_URL;
  return (
    <section className="py-24 md:py-40 bg-gradient-to-br from-surface via-white to-surface-dark relative overflow-hidden" id="about-company">
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px]" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #1e3a5f 1px, transparent 0)', backgroundSize: '40px 40px' }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-block px-5 py-2 bg-accent/10 text-accent text-sm font-semibold tracking-wider rounded-full mb-6">
            من نحن
          </span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary mb-6">
            شركة <span className="text-gradient">الراجحي</span> للمشروعات العمرانية
          </h2>
          <p className="text-xl text-text-muted max-w-3xl mx-auto leading-relaxed">
            تأسست شركة الراجحي في مصر عام 2009م، ومنذ ذلك الحين نحن رواد في مجال التطوير العقاري بمدينة الشروق
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
              viewport={{ once: true }}
              className="relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary-dark rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative p-6 md:p-8 rounded-2xl bg-white border border-border group-hover:border-accent/30 transition-all duration-300">
                <div className="text-4xl md:text-5xl font-black text-primary mb-2">
                  {stat.value}<span className="text-accent">{stat.suffix}</span>
                </div>
                <div className="text-text-muted font-medium">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            viewport={{ once: true }}
            className="space-y-8"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-black">
              <video
                className="w-full h-[400px] object-cover cursor-pointer"
                controls
                preload="auto"
                poster={'/public/'+heroPoster}
              >
                <source src={`${baseUrl}alrajhi-video.mp4`} type="video/mp4" />
              </video>
            </div>

            <div className="p-8 rounded-3xl bg-gradient-to-br from-primary to-primary-dark text-white">
              <h3 className="text-2xl font-bold mb-4">رؤيتنا</h3>
              <p className="text-white/80 leading-relaxed">
                أن نكون الشريك الأول في قطاع التطوير العقاري المصري، وتقديم مجتمعات عمرانية استثنائية تلبي تطلعات عملائنا
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <h3 className="text-2xl md:text-3xl font-bold text-primary mb-6">
              قيمتنا الأساسية
            </h3>
            {values.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                viewport={{ once: true }}
                className="group flex gap-5 p-6 rounded-2xl bg-white border border-border hover:border-accent/30 hover:shadow-xl transition-all duration-300 cursor-pointer"
              >
                <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white shadow-lg group-hover:scale-110 group-hover:shadow-accent/20 transition-all duration-300">
                  <span className="material-symbols-outlined text-2xl">{item.icon}</span>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-primary mb-2 group-hover:text-accent transition-colors duration-300">
                    {item.title}
                  </h4>
                  <p className="text-text-muted leading-relaxed">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}