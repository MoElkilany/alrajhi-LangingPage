import { Parallax, Reveal, Wipe } from './ui'
import { asset } from '../lib/site'

export default function About() {
  return (
    <section id="about" className="section bg-white">
      <div className="shell grid items-center gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
        <Wipe className="mx-auto w-full max-w-md">
          <Parallax amount={30} className="aspect-4/5">
          <img src={asset('aboutRajhiImage.jpeg')} alt="أحمد راجح، المدير التنفيذي" width="869" height="1280" loading="lazy" className="size-full object-cover object-top" />
          </Parallax>
        </Wipe>
        <div>
          <Reveal>
            <h2 className="title text-primary">شريكك في <span className="text-accent-deep">التطوير العقاري</span></h2>
            <p className="mt-3 text-lg font-bold text-accent-dark">أحمد راجح، المدير التنفيذي</p>
          </Reveal>
          <Reveal delay={0.08} className="mt-7 max-w-[65ch] space-y-4 text-lg leading-[1.9]">
            <p>أحمد راجح هو المدير التنفيذي لشركة الراجحي للمشاريع العمرانية، يتمتع بخبرة تزيد عن 18 عامًا في سوق العقارات المصري.</p>
            <p>حاصل على درجة <strong className="text-primary">ماجستير إدارة الأعمال (MBA)</strong> في الإدارة الاستراتيجية، يجمع بين الرؤية الاستراتيجية، والدقة الأكاديمية لضمان أفضل العوائد لعملائه.</p>
            <p>يلعب دورًا محوريًا في تطوير وإدارة المشاريع العقارية والتجارية في منطقة الشروق ومصر.</p>
          </Reveal>
          <Reveal delay={0.14} as="blockquote" className="mt-9 border-t border-primary/15 pt-8 text-xl leading-[1.85] font-bold text-primary text-pretty md:text-2xl md:leading-[1.8]">
            "دورنا هو اختيار الفرص التي تتجاوز السوق المباشر، لضمان أن يصبح كل استثمار ركيزة من ركائز الثروة المتوارثة لعملائنا."
          </Reveal>
        </div>
      </div>
    </section>
  )
}
