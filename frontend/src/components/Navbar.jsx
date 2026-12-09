import { Menu, MessageSquare, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar({ dbConnected, onOpenChat }) {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#top" className="brand" onClick={closeMenu}>
          <span className="brand-badge">OK</span>
          <span>OK Studio</span>
        </a>

        <nav
          className={`nav-links ${menuOpen ? 'nav-open' : ''}`}
          aria-label="Asosiy navigatsiya"
        >
          <a href="#xizmatlar" onClick={closeMenu}>Xizmatlar</a>
          <a href="#tariflar" onClick={closeMenu}>Tariflar</a>
          <a href="#faq" onClick={closeMenu}>FAQ</a>
          <a href="#aloqa" onClick={closeMenu}>Aloqa</a>
        </nav>

        <div className="nav-actions">
          <div className="db-pill" title="Backend va PostgreSQL holati">
            <span className={`status-dot ${dbConnected ? 'online' : 'offline'}`} />
            <span>{dbConnected ? 'PostgreSQL Online' : 'Baza kutilmoqda'}</span>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenChat()}>
            <MessageSquare size={16} />
            <span>OK bilan suhbat</span>
          </button>
          <button
            type="button"
            className="nav-menu-btn"
            aria-label={menuOpen ? 'Menuni yopish' : 'Menuni ochish'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
