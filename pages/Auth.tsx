import React from 'react';
import GlassLoginPage from '../components/auth/GlassLoginPage';

const AuthPage: React.FC = () => {
  // GlassLoginPage handles its own layout and styling - glassmorphism requires full viewport
  return <GlassLoginPage />;
};

export default AuthPage;

