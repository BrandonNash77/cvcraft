import { FileText, Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const theme = useStore((s) => s.theme);
  const toggle = useStore((s) => s.toggleTheme);
  const navigate = useNavigate();
  const close = () => setOpen(false);
  const goTo = (section: string) => { close(); navigate('/', { state: { section, at: Date.now() } }); };
  return (
    <header className="nav">
      <Link to="/" className="brand" onClick={close}><span className="mark"><FileText size={17} /></span>CVCraft</Link>
      <nav className={open ? 'nav-links open' : 'nav-links'} aria-label="Main">
        <NavLink to="/" end onClick={close}>Home</NavLink>
        <NavLink to="/templates" onClick={close}>Resume Templates</NavLink>
        <button onClick={() => goTo('features')}>Features</button>
        <button onClick={() => goTo('how')}>How It Works</button>
        <NavLink to="/dashboard" onClick={close}>My CVs</NavLink>
        <NavLink to="/login" onClick={close}>Login</NavLink>
        <NavLink to="/signup" onClick={close}>Sign Up</NavLink>
      </nav>
      <button className="icon-btn" onClick={toggle} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>{theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}</button>
      <Link to="/builder" className="btn primary nav-cta" onClick={close}>Build My CV</Link>
      <button className="icon-btn menu-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={19} /> : <Menu size={19} />}</button>
    </header>
  );
}
