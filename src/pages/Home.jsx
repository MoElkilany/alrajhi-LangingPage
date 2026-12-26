import Hero from '../components/Hero'
import HomeFinder from '../components/HomeFinder'
import Stats from '../components/Stats'
import ProjectsSection from '../components/ProjectsSection'
import Services from '../components/Services'
import AboutCompany from '../components/AboutCompany'
import AppSection from '../components/AppSection'
import CompanySection from '../components/CompanySection'
import About from '../components/About'
import Contact from '../components/Contact'
import { usePageTitle } from '../lib/format'

export default function Home() {
  usePageTitle('')
  return (
    <>
      <Hero />
      <HomeFinder />
      <Stats />
      <ProjectsSection />
      <Services />
      <AboutCompany />
      <CompanySection />
      <About />
      <AppSection />
      <Contact />
    </>
  )
}
