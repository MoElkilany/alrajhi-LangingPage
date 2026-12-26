export const EMAIL = 'info@alrajhi-developments.com'
export const FACEBOOK = 'https://www.facebook.com/p/الراجحى-للمشروعات-العمرانية-100063512006792/'
export const GOOGLE_PLAY = 'https://play.google.com/store/apps/details?id=com.alrajhi.realestate'
export const APP_STORE = 'https://apps.apple.com/us/app/%D8%A7%D9%84%D8%B1%D8%A7%D8%AC%D8%AD%D9%8A/id6757990415'
export const COMPANY = 'الراجحي للمشروعات العمرانية'

export const NAV_LINKS = [
  { to: '/projects', label: 'مشاريعنا' },
  { to: '/units', label: 'الوحدات' },
  { to: '/#services', label: 'خدماتنا' },
  { to: '/#about-company', label: 'من نحن' },
  { to: '/#company', label: 'قيمنا' },
  { to: '/#about', label: 'المدير التنفيذي' },
  { to: '/#app', label: 'التطبيق' },
  { to: '/#contact', label: 'تواصل معنا' },
]

export const asset = (file) => import.meta.env.BASE_URL + file
