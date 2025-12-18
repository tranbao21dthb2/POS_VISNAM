import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import PosPage from './pages/Pos';
import RealtimePage from './pages/Realtime';
import './App.css';

function Nav() {
  const location = useLocation();
  return (
    <nav className="nav">
      <div className="brand">POS_VISNAM</div>
      {/* <div className="links">
        <Link to="/pos" className={location.pathname === '/pos' ? 'active' : ''}>
          🛒 Bán Hàng
        </Link>
        <Link to="/realtime" className={location.pathname === '/realtime' ? 'active' : ''}>
          📊 Đơn Hàng
        </Link>
      </div> */}
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Nav />
        <main className="container">
          <Routes>
            <Route path="/pos" element={<PosPage />} />
            <Route path="/realtime" element={<RealtimePage />} />
            <Route path="*" element={<Navigate to="/pos" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App
