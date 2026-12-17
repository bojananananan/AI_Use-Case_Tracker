import { NavLink, Outlet } from 'react-router-dom'
import { BarChart3, ChevronDown, CircleHelp, LogOut, Plus, Sparkles, UserRound, WandSparkles } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export function AppShell() {
  const { profile, signOut } = useAuth()
  const manager = profile?.role === 'manager'

  return <div className="app-frame">
    <aside className="sidebar">
      <NavLink to={manager ? '/dashboard' : '/use-cases'} className="brand-lockup">
        <span className="brand-icon"><WandSparkles size={19} strokeWidth={2.2} /></span>
        <span className="brand-name">fieldnotes<span className="brand-dot">.</span></span>
      </NavLink>
      <div className="workspace-chip"><span className="workspace-avatar">A</span><span><strong>Acme Studio</strong><small>Team workspace</small></span><ChevronDown size={15} className="muted-icon" /></div>
      <div className="side-label">WORKSPACE</div>
      <nav className="side-nav">
        {manager ? <>
          <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><BarChart3 size={17} /> Overview</NavLink>
          <NavLink to="/review" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><CircleHelp size={17} /> Review use cases</NavLink>
        </> : <NavLink to="/use-cases" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Sparkles size={17} /> My use cases</NavLink>}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-link"><span className="help-icon"><CircleHelp size={16} /></span><span><strong>Need a hand?</strong><small>See how it works</small></span></div>
        <div className="profile-row"><span className="profile-avatar">{profile?.full_name?.slice(0, 1).toUpperCase() || 'U'}</span><span className="profile-details"><strong>{profile?.full_name || 'Your account'}</strong><small>{manager ? 'Manager' : 'Employee'}</small></span><button className="icon-button logout-button" onClick={() => void signOut()} aria-label="Log out"><LogOut size={16} /></button></div>
      </div>
    </aside>
    <div className="main-column">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>{manager ? 'Insights' : 'My use cases'}</strong></div><div className="topbar-right"><span className="secure-badge"><span /> Your team space</span><button className="user-mini" aria-label="Account"><span className="profile-avatar small">{profile?.full_name?.slice(0, 1).toUpperCase() || 'U'}</span><ChevronDown size={14} /></button></div></header>
      <main className="page-content"><Outlet /></main>
      <footer className="app-footer"><span>Made for teams finding more time with AI.</span><a href="https://github.com/bojananananan/AI_Use-Case_Tracker" target="_blank" rel="noreferrer">GitHub repository ↗</a></footer>
    </div>
  </div>
}

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
}

export function PrimaryButton({ children, onClick, type = 'button', disabled, className = '' }: { children: React.ReactNode; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean; className?: string }) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`button button-primary ${className}`}>{children}</button>
}

export function AddButton({ onClick, children = 'Add use case' }: { onClick: () => void; children?: React.ReactNode }) {
  return <PrimaryButton onClick={onClick}><Plus size={17} /> {children}</PrimaryButton>
}

export function Avatar({ name, color = 'sage' }: { name?: string | null; color?: 'sage' | 'blue' | 'peach' }) {
  return <span className={`avatar avatar-${color}`}>{name?.trim()?.slice(0, 1).toUpperCase() || <UserRound size={14} />}</span>
}
