import React from 'react';
import { useAuth } from '../context/AuthContext';

const ClientPortal: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-2 text-2xl font-semibold text-slate-100">
        Welcome, {user?.email ?? 'client'}
      </h1>
      <p className="mb-4 text-sm text-slate-300">
        Your personalized referral discounts and commission details will appear here.
      </p>
    </div>
  );
};

export default ClientPortal;

