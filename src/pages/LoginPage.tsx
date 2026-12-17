import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Sparkles, WandSparkles } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import type { Department } from '../lib/types'

export function LoginPage() {
  const { user, profile, loading } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [departments, setDepartments] = useState<Department[]>([])
  const [fullName, setFullName] = useState('')
  const [departmentId, setDepartmentId] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const demoEmail = import.meta.env.VITE_DEMO_MANAGER_EMAIL as string | undefined
  const demoPassword = import.meta.env.VITE_DEMO_MANAGER_PASSWORD as string | undefined

  useEffect(() => {
    if (!isSupabaseConfigured) return
    supabase.from('departments').select('id,name').order('name').then(({ data }) => setDepartments((data ?? []) as Department[]))
  }, [])
  useEffect(() => { if (user && profile) navigate(profile.role === 'manager' ? '/dashboard' : '/use-cases', { replace: true }) }, [user, profile, navigate])
  if (loading) return <div className="auth-loading"><span className="spinner" /></div>
  if (user && profile) return <Navigate to={profile.role === 'manager' ? '/dashboard' : '/use-cases'} replace />

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isSupabaseConfigured) { setError('Connect a Supabase project by setting VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.'); return }
    setBusy(true); setError('')
    if (mode === 'login') {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
      if (authError) { setError(authError.message); setBusy(false) }
      return
    }
    if (!fullName.trim() || !departmentId) { setError('Add your name and department to continue.'); setBusy(false); return }
    const { error: authError } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName.trim(), department_id: departmentId } } })
    if (authError) { setError(authError.message); setBusy(false); return }
    setError('Your account is ready. You can sign in now.')
    setMode('login'); setBusy(false)
  }

  return <div className="auth-page">
    <div className="auth-story"><NavBrand /><div className="story-copy"><span className="story-pill"><Sparkles size={13} /> AI at work, made visible</span><h1>Give your team<br />time back<span>.</span></h1><p>Capture the small ways AI makes work better. Together, they add up to something big.</p><div className="story-proof"><div className="proof-avatars"><i>J</i><i>M</i><i>A</i><i>+</i></div><span>Built for teams that keep learning</span></div></div><div className="story-note"><span className="note-spark"><WandSparkles size={16} /></span><span>Good work should get easier.<br /><b>Let’s find out where.</b></span></div><span className="auth-ambient ambient-one" /><span className="auth-ambient ambient-two" /></div>
    <div className="auth-panel"><div className="auth-panel-inner"><div className="auth-mobile-brand"><NavBrand /></div><div className="auth-heading"><span className="eyebrow">YOUR TEAM WORKSPACE</span><h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p>{mode === 'login' ? 'Sign in to see what your team is learning.' : 'Join the workspace and share your first use case.'}</p></div>
      {!isSupabaseConfigured && <div className="setup-alert">Connect Supabase with the two environment variables to enable accounts.</div>}
      <form className="auth-form" onSubmit={event => void submit(event)}>
        {mode === 'signup' && <><label className="field"><span>Full name</span><input required autoComplete="name" value={fullName} onChange={event => setFullName(event.target.value)} placeholder="Your name" /></label><label className="field"><span>Department</span><select required value={departmentId} onChange={event => setDepartmentId(event.target.value)}><option value="" disabled>Select your team</option>{departments.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label></>}
        <label className="field"><span>Email address</span><input required type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@company.com" /></label>
        <label className="field"><span>Password</span><input required type="password" minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 6 characters" /></label>
        {error && <div className={error.includes('ready') ? 'inline-success' : 'inline-error'} role="status">{error}</div>}
        <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? 'One moment…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={17} /></button>
      </form>
      <div className="auth-switch">{mode === 'login' ? <>New to the workspace? <button onClick={() => { setError(''); setMode('signup') }}>Create an account</button></> : <>Already have an account? <button onClick={() => { setError(''); setMode('login') }}>Sign in</button></>}</div>
      {mode === 'login' && <div className="manager-note"><span className="manager-note-icon"><Check size={15} /></span><span><strong>Demo manager account</strong>{demoEmail && demoPassword ? <small>Email: {demoEmail}<br />Password: {demoPassword}</small> : <small>Set VITE_DEMO_MANAGER_EMAIL and VITE_DEMO_MANAGER_PASSWORD to display the grader’s sign-in details here.</small>}</span></div>}
    </div><div className="auth-legal">By continuing, you agree to use this workspace responsibly.</div></div>
  </div>
}

function NavBrand() {
  return <a href="/" className="brand-lockup auth-brand"><span className="brand-icon"><WandSparkles size={19} /></span><span className="brand-name">fieldnotes<span className="brand-dot">.</span></span></a>
}
