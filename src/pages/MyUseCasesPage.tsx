import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, Clock3, MoreHorizontal, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react'
import { AddButton, PageHeading } from '../components/AppShell'
import { LoadingState, ErrorState } from '../components/LoadingState'
import { StatusBadge } from '../components/StatusBadge'
import { UseCaseForm } from '../components/UseCaseForm'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import type { UseCase } from '../lib/types'

export function MyUseCasesPage() {
  const { profile } = useAuth()
  const [items, setItems] = useState<UseCase[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<UseCase | null | undefined>(undefined)
  const [menuFor, setMenuFor] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    const { data, error: queryError } = await supabase.from('use_cases').select('*, departments(name)').order('created_at', { ascending: false })
    if (queryError) setError(queryError.message)
    setItems((data ?? []) as UseCase[])
    setLoading(false)
  }, [])
  useEffect(() => { void load() }, [load])

  const hours = useMemo(() => items.filter(item => item.status === 'In use').reduce((sum, item) => sum + Number(item.hours_saved_per_week), 0), [items])
  const greeting = profile?.full_name?.split(' ')[0] || 'there'
  const remove = async (item: UseCase) => {
    if (!window.confirm(`Delete “${item.title}”? This can’t be undone.`)) return
    const { error: deleteError } = await supabase.from('use_cases').delete().eq('id', item.id)
    if (deleteError) setError(deleteError.message)
    else setItems(current => current.filter(entry => entry.id !== item.id))
    setMenuFor(null)
  }

  return <>
    <PageHeading eyebrow="YOUR AI STORY" title={`A little more time, ${greeting}.`} description="Keep track of the ways AI is making your work easier." action={<AddButton onClick={() => setEditing(null)} />} />
    <div className="welcome-strip"><div className="welcome-mark"><Sparkles size={19} /></div><div><strong>Your ideas help the whole team learn.</strong><span>Share a use case, then check back to see how it develops.</span></div><div className="welcome-hours"><strong>{hours.toFixed(hours % 1 ? 1 : 0)}<small>h</small></strong><span>saved per week<br />in use</span></div></div>
    <div className="section-heading"><div><h2>My use cases <span className="count-bubble">{items.length}</span></h2><p>Your latest ideas, all in one place.</p></div><button className="button button-secondary mobile-add" onClick={() => setEditing(null)}><Plus size={16} /> Add new</button></div>
    {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : items.length === 0 ? <div className="empty-state"><div className="empty-icon"><Sparkles size={22} /></div><h3>Your first use case starts here</h3><p>What’s one task AI has made a little easier?</p><AddButton onClick={() => setEditing(null)}>Add your first use case</AddButton></div> : <div className="use-case-list">{items.map(item => <article className="use-case-card" key={item.id}>
      <div className="case-main"><div className="case-icon"><Sparkles size={18} /></div><div className="case-info"><div className="case-title-row"><h3>{item.title}</h3><StatusBadge status={item.status} /></div><p>{item.problem}</p><div className="case-meta"><span className="tool-pill"><span className={`tool-dot tool-${item.ai_tool.toLowerCase()}`} />{item.ai_tool}</span><span className="meta-divider" /><span>{item.departments?.name || 'Department'}</span><span className="meta-divider" /><span><Clock3 size={13} /> {Number(item.hours_saved_per_week)}h / week</span></div>
      {item.manager_comment && <div className="manager-comment"><span>Manager note</span>{item.manager_comment}</div>}</div></div>
      <div className="case-actions"><span className="case-date">Added {new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span><div className="menu-wrap"><button className="icon-button" aria-label={`More actions for ${item.title}`} onClick={() => setMenuFor(menuFor === item.id ? null : item.id)}><MoreHorizontal size={19} /></button>{menuFor === item.id && <div className="action-menu"><button onClick={() => { setEditing(item); setMenuFor(null) }}><Pencil size={14} /> Edit</button><button className="danger-text" onClick={() => void remove(item)}><Trash2 size={14} /> Delete</button></div>}</div></div>
    </article>)}</div>}
    <div className="below-note"><span className="tiny-spark"><Sparkles size={13} /></span><span>Every small improvement adds up. Your team’s manager can see these ideas and help move them forward.</span><ArrowUpRight size={14} /></div>
    {editing !== undefined && <UseCaseForm item={editing} onClose={() => setEditing(undefined)} onSaved={() => void load()} />}
    {menuFor && <button className="menu-dismiss" aria-label="Close actions menu" onClick={() => setMenuFor(null)} />}
  </>
}
