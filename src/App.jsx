import Header from './components/Header'
import Hero from './components/Hero'
import CompanySection from './components/CompanySection'
import About from './components/About'
import Companies from './components/Companies'
import Philosophy from './components/Philosophy'
import Services from './components/Services'
import AppSection from './components/AppSection'
import Contact from './components/Contact'
import Footer from './components/Footer'

function App() {
  return (
    <div className="font-cairo">
      <Header />
      <main>
        <Hero />
        <CompanySection />
        <Services />
        <Companies />
        <AppSection />
        <About />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

export default App