import mockupApp from '../assets/mockupApp.webp'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Reveal } from './ui'
import { APP_STORE, GOOGLE_PLAY } from '../lib/site'

const PlayStoreIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.61-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.199-3.198l2.807 1.626a1 1 0 010 1.73l-2.808 1.626L15.206 12l2.492-2.491zM5.864 2.658L16.8 8.99l-2.302 2.302-8.634-8.634z"/>
  </svg>
);

const AppStoreIcon = () => (
  <svg className="w-6 h-6" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
  </svg>
);

const STORES = [
  { href: GOOGLE_PLAY, name: 'Google Play', Logo: PlayStoreIcon },
  { href: APP_STORE, name: 'App Store', Logo: AppStoreIcon },
]

export default function AppSection() {
  const ref = useRef(null)
  const still = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const y = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [220, 0])
  const rotate = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [10, -4])
  return (
    <section ref={ref} id="app" className="overflow-hidden bg-primary text-white">
      <div className="shell grid items-center gap-x-16 gap-y-12 pt-20 lg:grid-cols-[1.4fr_1fr] lg:pt-0">
        <Reveal className="lg:py-28">
          <h2 className="title">جميع <span className="text-accent-light">المشاريع والعروض</span> في تطبيق واحد</h2>
          <p className="mt-5 max-w-xl text-lg leading-[1.9] text-white/75">
            حمل التطبيق الآن وتمتع بإمكانية استعراض المشاريع المتاحة، متابعة تقدم إنجاز عقارك، الحصول على عروض حصرية، والتواصل المباشر معنا بسهولة في أي وقت.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            {STORES.map(({ href, name, Logo }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="btn bg-white text-primary hover:bg-accent-light">
                <Logo />
                <span className="text-start leading-tight"><span className="block text-xs font-medium">تحميل من</span><span dir="ltr">{name}</span></span>
              </a>
            ))}
          </div>
        </Reveal>
        <motion.div style={{ y, rotate }} className="mx-auto h-[24rem] origin-bottom w-60 self-end overflow-hidden rounded-t-[2rem] border-8 border-b-0 border-primary-dark lg:h-[30rem] lg:w-72">
          <img src={mockupApp} alt="شاشة من تطبيق الراجحي" width="640" height="1391" loading="lazy" className="w-full" />
        </motion.div>
      </div>
    </section>
  )
}
