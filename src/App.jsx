import React, { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Customers from './pages/Customers.jsx';
import CustomerDetail from './pages/CustomerDetail.jsx';
import Tickets from './pages/Tickets.jsx';
import NewTicket from './pages/NewTicket.jsx';
import TicketDetail from './pages/TicketDetail.jsx';
import Inventory from './pages/Inventory.jsx';
import PartDetail from './pages/PartDetail.jsx';
import Invoices from './pages/Invoices.jsx';
import InvoiceDetail from './pages/InvoiceDetail.jsx';
import { getToken, logout } from './auth';
import { api } from './api';

export default function App() {
  const [user, setUser] = useState(null);
  const [bootState, setBootState] = useState('loading'); // loading | ready | logged-out

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      if (!getToken()) {
        setBootState('logged-out');
        return;
      }
      try {
        const res = await api.me();
        if (!cancelled) {
          setUser(res.user);
          setBootState('ready');
        }
      } catch {
        if (!cancelled) setBootState('logged-out');
      }
    }
    boot();
    return () => { cancelled = true; };
  }, []);

  if (bootState === 'loading') {
    return <div className="min-h-screen flex items-center justify-center">Loading…</div>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? <Navigate to="/" replace /> : <Login onSuccess={(u) => { setUser(u); setBootState('ready'); }} />
        }
      />
      <Route
        path="/*"
        element={
          user ? (
            <Layout user={user} onLogout={() => { logout(); setUser(null); setBootState('logged-out'); }}>
              <Routes>
                <Route index element={<Dashboard />} />
                <Route path="customers" element={<Customers />} />
                <Route path="customers/:id" element={<CustomerDetail />} />
                <Route path="tickets" element={<Tickets />} />
                <Route path="tickets/new" element={<NewTicket />} />
                <Route path="tickets/:id" element={<TicketDetail user={user} />} />
                <Route path="inventory" element={<Inventory user={user} />} />
                <Route path="inventory/:id" element={<PartDetail user={user} />} />
                <Route path="invoices" element={<Invoices />} />
                <Route path="invoices/:id" element={<InvoiceDetail user={user} />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}
