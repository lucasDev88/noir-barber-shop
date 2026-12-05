import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import BookingWizard from './components/sections/BookingWizard';
import ProfilePage from './pages/ProfilePage';
import { FloatingNavbar } from './components/layout';
import Footer from './components/layout/Footer';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <FloatingNavbar />
        <main id="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/booking" element={<BookingWizard />} />
            <Route path="/booking/step1" element={<BookingWizard />} />
            <Route path="/booking/step2" element={<BookingWizard />} />
            <Route path="/booking/step3" element={<BookingWizard />} />
            <Route path="/booking/step4" element={<BookingWizard />} />
            <Route path="/booking/step5" element={<BookingWizard />} />
            <Route path="/booking/step6" element={<BookingWizard />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </main>
        <Footer />
      </Router>
    </QueryClientProvider>
  );
}

export default App;