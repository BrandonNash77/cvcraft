import { Menu, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { setLang, tr, useLang } from '../../i18n';
import logo from '../../brand/logo.png';
import { useAuth } from '../../store/useAuth';
import { useStore } from '../../store/useStore';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const lang = useLang((s) => s.lang);
  const user = useAuth((s) => s.user);
  const theme = useStore((s) => s.theme);
  const toggle = useStore((s) => s.toggleTheme);
  const navigate = useNavigate();
  const close = () => setOpen(false);
  const goTo = (section: string) => { close(); navigate('/', { state: { section, at: Date.now() } }); };
  return (
    <header className="nav">
      <Link to="/" className="brand" onClick={close}><img className="logo" src={logo} alt="" width={36} height={36} />CVCraft</Link>
      <nav className={open ? 'nav-links open' : 'nav-links'} aria-label={tr('Main', 'Principale')}>
        <NavLink to="/" end onClick={close}>{tr('Home', 'Accueil')}</NavLink>
        <NavLink to="/templates" onClick={close}>{tr('Resume Templates', 'Modèles de CV')}</NavLink>
        <button onClick={() => goTo('features')}>{tr('Features', 'Fonctionnalités')}</button>
        <button onClick={() => goTo('how')}>{tr('How It Works', 'Comment ça marche')}</button>
        <NavLink to="/dashboard" onClick={close}>{tr('My CVs', 'Mes CV')}</NavLink>
        {user ? <NavLink to="/login" onClick={close}>{tr('My account', 'Mon compte')}</NavLink> : <>
          <NavLink to="/login" onClick={close}>{tr('Login', 'Connexion')}</NavLink>
          <NavLink to="/signup" onClick={close}>{tr('Sign Up', 'Inscription')}</NavLink>
        </>}
      </nav>
      <button className="icon-btn lang-btn" lang={lang === 'en' ? 'fr' : 'en'} onClick={() => setLang(lang === 'en' ? 'fr' : 'en')} aria-label={tr('Passer en français', 'Switch to English')} title={tr('Français', 'English')}>{tr('FR', 'EN')}</button>
      <button className="icon-btn" onClick={toggle} aria-label={theme === 'light' ? tr('Switch to dark mode', 'Passer en mode sombre') : tr('Switch to light mode', 'Passer en mode clair')}>{theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}</button>
      <Link to="/builder" className="btn primary nav-cta" onClick={close}><span className="cta-long">{tr('Build My CV', 'Créer mon CV')}</span><span className="cta-short">{tr('Build', 'Créer')}</span></Link>
      <button className="icon-btn menu-btn" aria-label={tr('Menu', 'Menu')} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={19} /> : <Menu size={19} />}</button>
    </header>
  );
}
