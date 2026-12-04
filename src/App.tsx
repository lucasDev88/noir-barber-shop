import { Navbar, Footer } from './components/layout';
import { Hero, Services, Pricing, About, Gallery, Contact } from './components/sections';

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Services />
        <Pricing />
        <About />
        <Gallery />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default App;