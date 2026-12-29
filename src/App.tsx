import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Deals from './pages/Deals';
import ProductDetail from './pages/ProductDetail';
import Partners from './pages/Partners';
import Favorites from './pages/Favorites';
import Account from './pages/Account';
import Contact from './pages/Contact';
import Admin from './pages/Admin';
import { About, Cookies, Privacy } from './pages/StaticPages';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="/ofertas" element={<Deals />} />
              <Route path="/oferta/:id" element={<ProductDetail />} />
              <Route path="/parceiros" element={<Partners />} />
              <Route path="/favoritos" element={<Favorites />} />
              <Route path="/conta" element={<Account />} />
              <Route path="/contacto" element={<Contact />} />
              <Route path="/sobre" element={<About />} />
              <Route path="/privacidade" element={<Privacy />} />
              <Route path="/cookies" element={<Cookies />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
