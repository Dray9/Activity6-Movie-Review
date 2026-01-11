import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import MovieDetail from './pages/MovieDetail';
import AdminLogin from './components/AdminLogin';
import { useState } from 'react';

function App() {
  const [isAdmin, setIsAdmin] = useState(!!localStorage.getItem('adminToken'));
  const handleLogin = () => setIsAdmin(true);
  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAdmin(false);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home isAdmin={isAdmin} onLogout={handleLogout} />} />
        <Route path="/movie/:id" element={<MovieDetail isAdmin={isAdmin} />} />
        <Route path="/admin" element={<AdminLogin onLogin={handleLogin} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;