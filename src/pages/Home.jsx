import Hero from '../components/Hero'
import Introduction from '../components/Introduction'
import LatestProjects from '../components/LatestProjects'
import Offers from '../components/Offers'
import Malls from '../components/Malls'
import Services from '../components/Services'
import AboutCompany from '../components/AboutCompany'
import CompanySection from '../components/CompanySection'
import About from '../components/About'
import AppSection from '../components/AppSection'
import Contact from '../components/Contact'
import { usePageTitle } from '../lib/format'

export default function Home() {
  usePageTitle('')
  return (
    <>
      <Hero />
      <Introduction />
      <LatestProjects />
      <Offers />
      <Malls />
      <Services />
      <AboutCompany />
      <CompanySection />
      <About />
      <AppSection />
      <Contact />
    </>
  )
}
