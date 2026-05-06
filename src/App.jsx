import Header from './components/Header'
import Hero from './components/Hero'
import CompanySection from './components/CompanySection'
import AboutCompany from './components/AboutCompany'
import Services from './components/Services'
import About from './components/About'
import AppSection from './components/AppSection'
import Contact from './components/Contact'
import Footer from './components/Footer'

function App() {
  return (
    <div className="font-cairo">
      <Header />
      <main>
        <Hero />
        <Services />
        <AboutCompany />
        <AppSection />
        <CompanySection />
        <About />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

export default App