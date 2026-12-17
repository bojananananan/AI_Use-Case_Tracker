import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Filter, MessageSquareText, Search, X } from 'lucide-react'
import { Avatar, PageHeading } from '../components/AppShell'
import { ErrorState, LoadingState } from '../components/LoadingState'
import { supabase } from '../lib/supabase'
import type { Department, Status, UseCase } from '../lib/types'
import { STATUSES } from '../lib/types'

export function ManagerReviewPage() {
  const [items, setItems] = useState<UseCase[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [departmentFilter, setDepartmentFilter] = useState('All departments')
  const [search, setSearch] = useState('')
  const [activeComment, setActiveComment] = useState<UseCase | null>(null)
  const [comment, setComment] = useState('')
  const [savingComment, setSavingComment] = useState(false)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    const [cases, depts] = await Promise.all([
      supabase.from('use_cases').select('*, profiles!use_cases_user_id_fkey(full_name), departments!use_cases_department_id_fkey(name)').order('created_at', { ascending: false }),
      supabase.from('departments').select('id,name').order('name'),
    ])
    if (cases.error) setError(cases.error.message)
    setItems((cases.data ?? []) as UseCase[]); setDepartments((depts.data ?? []) as Department[]); setLoading(false)
  }, [])
  useEffect(() => { void load() }, [load])

  const visible = useMemo(() => items.filter(item =>
    (statusFilter === 'All statuses' || item.status === statusFilter) &&
    (departmentFilter === 'All departments' || item.department_id === departmentFilter) &&
    (!search || `${item.title} ${item.problem} ${item.profiles?.full_name ?? ''}`.toLowerCase().includes(search.toLowerCase())),
  ), [items, statusFilter, departmentFilter, search])

  const updateStatus = async (item: UseCase, status: Status) => {
    const { error: updateError } = await supabase.from('use_cases').update({ status }).eq('id', item.id)
    if (updateError) setError(updateError.message)
    else setItems(current => current.map(entry => entry.id === item.id ? { ...entry, status } : entry))
  }
  const saveComment = async () => {
    if (!activeComment) return
    setSavingComment(true)
    const { error: updateError } = await supabase.from('use_cases').update({ manager_comment: comment.trim() || null }).eq('id', activeComment.id)
    setSavingComment(false)
    if (updateError) setError(updateError.message)
    else { setItems(current => current.map(entry => entry.id === activeComment.id ? { ...entry, manager_comment: comment.trim() || null } : entry)); setActiveComment(null) }
  }

  return <>
    <PageHeading eyebrow="TEAM WORKSPACE" title="Review use cases" description="A clear view of what your team is trying, testing, and putting to work." />
    <div className="review-summary"><div className="review-summary-icon"><Filter size={18} /></div><div><strong>{items.length} use cases submitted</strong><span>Thoughtful feedback helps good ideas move forward.</span></div><div className="review-summary-count"><strong>{items.filter(item => item.status === 'Idea').length}</strong><span>awaiting review</span></div></div>
    <div className="review-toolbar"><div className="search-field"><Search size={16} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search use cases or people" /></div><div className="filter-fields"><select value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option>All statuses</option>{STATUSES.map(status => <option key={status}>{status}</option>)}</select><select value={departmentFilter} onChange={event => setDepartmentFilter(event.target.value)}><option>All departments</option>{departments.map(department => <option value={department.id} key={department.id}>{department.name}</option>)}</select></div></div>
    {loading ? <LoadingState message="Gathering team use cases…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : visible.length === 0 ? <div className="empty-state compact"><div className="empty-icon"><Search size={20} /></div><h3>No matching use cases</h3><p>Try another search or clear one of your filters.</p><button className="button button-quiet" onClick={() => { setSearch(''); setDepartmentFilter('All departments'); setStatusFilter('All statuses') }}>Clear filters</button></div> : <div className="review-list">{visible.map(item => <article className="review-card" key={item.id}>
      <div className="review-person"><Avatar name={item.profiles?.full_name} color={item.department_id.slice(-1).charCodeAt(0) % 2 ? 'blue' : 'peach'} /><div><strong>{item.profiles?.full_name || 'Team member'}</strong><span>{item.departments?.name || 'Department'} · {new Date(item.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span></div></div>
      <div className="review-case"><div className="review-case-heading"><div><h3>{item.title}</h3><p>{item.problem}</p></div><span className="tool-pill"><span className={`tool-dot tool-${item.ai_tool.toLowerCase()}`} />{item.ai_tool}</span></div><div className="review-case-bottom"><span className="hours-inline"><span className="hours-icon"><span /></span>{Number(item.hours_saved_per_week)} hours saved / week</span>{item.manager_comment ? <span className="comment-preview"><MessageSquareText size={14} /> {item.manager_comment}</span> : <span className="comment-preview empty-comment">No manager note yet</span>}</div></div>
      <div className="review-controls"><label className="review-status-label">STATUS<select className={`status-select status-select-${item.status.toLowerCase().replace(' ', '-')}`} value={item.status} onChange={event => void updateStatus(item, event.target.value as Status)} aria-label={`Status for ${item.title}`}>{STATUSES.map(status => <option key={status}>{status}</option>)}</select></label><button className="comment-button" onClick={() => { setActiveComment(item); setComment(item.manager_comment || '') }}><MessageSquareText size={15} /> {item.manager_comment ? 'Edit note' : 'Add note'}</button></div>
    </article>)}</div>}
    <div className="review-footnote"><span className="tiny-spark"><Check size={12} /></span> Keep feedback kind, specific, and easy to act on.</div>
    {activeComment && <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setActiveComment(null) }}><section className="modal-card comment-modal" role="dialog" aria-modal="true" aria-labelledby="comment-title"><div className="modal-heading"><div><span className="eyebrow">MANAGER FEEDBACK</span><h2 id="comment-title">A note for {activeComment.profiles?.full_name?.split(' ')[0] || 'your teammate'}</h2><p>On “{activeComment.title}”</p></div><button className="icon-button" onClick={() => setActiveComment(null)} aria-label="Close"><X size={19} /></button></div><label className="field"><span>Manager comment</span><textarea autoFocus rows={5} maxLength={500} placeholder="Share a thought, a question, or an encouraging next step…" value={comment} onChange={event => setComment(event.target.value)} /></label><div className="comment-counter">{comment.length} / 500</div><div className="modal-actions"><button className="button button-quiet" onClick={() => setActiveComment(null)}>Cancel</button><button className="button button-primary" onClick={() => void saveComment()} disabled={savingComment}>{savingComment ? 'Saving…' : 'Save note'}</button></div></section></div>}
  </>
}
