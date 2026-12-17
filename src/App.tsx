import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { QueryProvider } from './lib/query/providers';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ProtectedRoute } from './components/auth';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import BookingWizard from './components/sections/BookingWizard';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { FloatingNavbar } from './components/layout';
import Footer from './components/layout/Footer';
import { PageTransitionWrapper } from './components/ui/motion';

function App() {
  return (
    <QueryProvider>
      <AuthProvider>
        <ThemeProvider>
          <Router>
            <FloatingNavbar />
            <main id="main-content">
              <AnimatePresence mode="wait" initial={false}>
                <Routes>
                  <Route path="/" element={<PageTransitionWrapper><HomePage /></PageTransitionWrapper>} />
                  <Route path="/services" element={<PageTransitionWrapper><ServicesPage /></PageTransitionWrapper>} />
                  <Route path="/login" element={<PageTransitionWrapper><LoginPage /></PageTransitionWrapper>} />
                  <Route path="/register" element={<PageTransitionWrapper><RegisterPage /></PageTransitionWrapper>} />
                  <Route
                    path="/booking"
                    element={
                      <ProtectedRoute>
                        <PageTransitionWrapper><BookingWizard /></PageTransitionWrapper>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/booking/step1"
                    element={
                      <ProtectedRoute>
                        <PageTransitionWrapper><BookingWizard /></PageTransitionWrapper>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/booking/step2"
                    element={
                      <ProtectedRoute>
                        <PageTransitionWrapper><BookingWizard /></PageTransitionWrapper>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/booking/step3"
                    element={
                      <ProtectedRoute>
                        <PageTransitionWrapper><BookingWizard /></PageTransitionWrapper>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/booking/step4"
                    element={
                      <ProtectedRoute>
                        <PageTransitionWrapper><BookingWizard /></PageTransitionWrapper>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/booking/step5"
                    element={
                      <ProtectedRoute>
                        <PageTransitionWrapper><BookingWizard /></PageTransitionWrapper>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/booking/step6"
                    element={
                      <ProtectedRoute>
                        <PageTransitionWrapper><BookingWizard /></PageTransitionWrapper>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <PageTransitionWrapper><ProfilePage /></PageTransitionWrapper>
                      </ProtectedRoute>
                    }
                  />
                </Routes>
              </AnimatePresence>
            </main>
            <Footer />
          </Router>
        </ThemeProvider>
      </AuthProvider>
    </QueryProvider>
  );
}

export default App;