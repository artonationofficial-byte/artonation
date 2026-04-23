import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop.tsx';
import Navbar from './components/Navbar.tsx';
import Footer from './components/Footer.tsx';
import Home from './pages/Home.tsx';
import Portfolio from './pages/Portfolio.tsx';
import Services from './pages/Services.tsx';
import FAQ from './pages/FAQ.tsx';
import ReferralProgram from './pages/ReferralProgram.tsx';
import GlassLoginModal from './components/auth/GlassLoginModal.tsx';
import QuoteRequestModal from './components/QuoteRequestModal.tsx';
import { AuthProvider } from './context/AuthContext_v2.tsx';

// Create context for login modal
export const LoginModalContext = React.createContext<{
  openLoginModal: () => void;
  closeLoginModal: () => void;
} | null>(null);

// Create context for quote request modal
export const QuoteModalContext = React.createContext<{
  openQuoteModal: () => void;
  closeQuoteModal: () => void;
} | null>(null);

const App: React.FC = () => {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);

  const openLoginModal = () => setShowLoginModal(true);
  const closeLoginModal = () => setShowLoginModal(false);

  const openQuoteModal = () => setShowQuoteModal(true);
  const closeQuoteModal = () => setShowQuoteModal(false);

  return (
    <AuthProvider>
      <LoginModalContext.Provider value={{ openLoginModal, closeLoginModal }}>
        <QuoteModalContext.Provider value={{ openQuoteModal, closeQuoteModal }}>
          <Router>
            <ScrollToTop />
            <div className="flex flex-col min-h-screen">
              {/* Glass Login Modal */}
              <GlassLoginModal
                isOpen={showLoginModal}
                onClose={closeLoginModal}
              />

              {/* Quote Request Modal */}
              <QuoteRequestModal
                isOpen={showQuoteModal}
                onClose={closeQuoteModal}
              />

              <Navbar />
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/portfolio" element={<Portfolio />} />
                  <Route path="/services" element={<Services />} />
                  <Route path="/faq" element={<FAQ />} />
                  <Route path="/referral" element={<ReferralProgram />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </Router>
        </QuoteModalContext.Provider>
      </LoginModalContext.Provider>
    </AuthProvider>
  );
};

export default App;
