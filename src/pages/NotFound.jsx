import { Link } from 'react-router'
import { Message } from '../components/ui'
import { usePageTitle } from '../lib/format'

export default function NotFound({ title = 'الصفحة غير موجودة', children = 'ربما تغير الرابط أو لم يعد هذا العقار معروضًا.' }) {
  usePageTitle(title)
  return (
    <>
      <div className="h-28 bg-primary-dark lg:h-36" />
      <div className="flex min-h-[70svh] items-center justify-center">
        <Message icon="location_off" title={title} action={<Link to="/projects" className="btn btn-primary">تصفح كل المشاريع</Link>}>{children}</Message>
      </div>
    </>
  )
}
