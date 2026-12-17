import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, BarChart3, Clock3, Sparkles, TrendingUp, UsersRound } from 'lucide-react'
import { Avatar, PageHeading } from '../components/AppShell'
import { ErrorState, LoadingState } from '../components/LoadingState'
import { StatusBadge } from '../components/StatusBadge'
import { supabase } from '../lib/supabase'
import type { Department, Status, UseCase } from '../lib/types'
import { STATUSES } from '../lib/types'

const tones: Record<Status, string> = { Idea: 'bar-idea', Testing: 'bar-testing', 'In use': 'bar-inuse', Rejected: 'bar-rejected' }
const toolTones: Record<string, string> = { ChatGPT: 'tool-fill-chatgpt', Claude: 'tool-fill-claude', Copilot: 'tool-fill-copilot', Gemini: 'tool-fill-gemini', Other: 'tool-fill-other' }

export function DashboardPage() {
  const [items, setItems] = useState<UseCase[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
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

  const stats = useMemo(() => {
    const live = items.filter(item => item.status === 'In use')
    const statusCounts = Object.fromEntries(STATUSES.map(status => [status, items.filter(item => item.status === status).length])) as Record<Status, number>
    const byDepartment = departments.map(dept => ({ ...dept, hours: live.filter(item => item.department_id === dept.id).reduce((sum, item) => sum + Number(item.hours_saved_per_week), 0), count: items.filter(item => item.department_id === dept.id).length })).sort((a, b) => b.hours - a.hours)
    const tools = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other'].map(name => ({ name, count: items.filter(item => item.ai_tool === name).length })).sort((a, b) => b.count - a.count)
    return { live, statusCounts, byDepartment, tools, totalHours: live.reduce((sum, item) => sum + Number(item.hours_saved_per_week), 0) }
  }, [items, departments])
  const maxDepartmentHours = Math.max(1, ...stats.byDepartment.map(item => item.hours))
  const maxToolCount = Math.max(1, ...stats.tools.map(item => item.count))
  const maxStatusCount = Math.max(1, ...STATUSES.map(status => stats.statusCounts[status]))

  return <>
    <PageHeading eyebrow="A VIEW OF THE WHOLE TEAM" title="AI is giving time back." description="A snapshot of the ways your team is putting AI to work." action={<span className="updated-chip"><span /> Live team data</span>} />
    {loading ? <LoadingState message="Pulling together the team picture…" /> : error ? <ErrorState message={error} onRetry={() => void load()} /> : <>
      <section className="dashboard-hero"><div className="dash-hero-content"><div className="dash-label"><span className="dash-label-icon"><Sparkles size={14} /></span> TEAM TIME BACK</div><div className="dash-big-number">{stats.totalHours.toLocaleString(undefined, { maximumFractionDigits: 1 })}<span>hrs</span></div><p>saved every week by use cases that are in use</p><div className="dash-hero-bottom"><span className="hero-trend"><TrendingUp size={14} /> Time well spent</span><span className="hero-separator" /><span>{stats.live.length} use cases in use</span></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit orbit-three"/><span className="hero-sun"><Sparkles size={26} /></span><span className="orbit-dot dot-one"/><span className="orbit-dot dot-two"/><span className="orbit-dot dot-three"/><span className="hero-art-caption">Better work,<br /><b>one idea at a time.</b></span></div></section>
      <section className="stat-card-grid"><article className="stat-card"><div className="stat-card-top"><span className="stat-icon icon-lilac"><UsersRound size={17} /></span><span className="stat-mini-label">USE CASES</span></div><strong>{items.length}</strong><span className="stat-card-note">ideas shared by your team</span></article><article className="stat-card"><div className="stat-card-top"><span className="stat-icon icon-peach"><Clock3 size={17} /></span><span className="stat-mini-label">IN USE</span></div><strong>{stats.live.length}</strong><span className="stat-card-note">being used in day-to-day work</span></article><article className="stat-card"><div className="stat-card-top"><span className="stat-icon icon-mint"><BarChart3 size={17} /></span><span className="stat-mini-label">DEPARTMENTS</span></div><strong>{new Set(items.map(item => item.department_id)).size}</strong><span className="stat-card-note">teams putting AI to work</span></article></section>
      <section className="dashboard-grid"><article className="dash-panel status-panel"><div className="panel-heading"><div><h2>Where ideas stand</h2><p>A healthy mix of exploration and progress.</p></div><span className="panel-icon"><BarChart3 size={16} /></span></div><div className="status-chart">{STATUSES.map(status => <div className="status-chart-row" key={status}><div className="status-row-top"><StatusBadge status={status} /><span className="chart-count">{stats.statusCounts[status]}</span></div><div className="bar-track"><span className={`bar-fill ${tones[status]}`} style={{ width: `${Math.max(stats.statusCounts[status] ? 8 : 0, stats.statusCounts[status] / maxStatusCount * 100)}%` }} /></div></div>)}</div><div className="panel-caption"><span className="caption-dot" /> {stats.statusCounts['Idea']} {stats.statusCounts['Idea'] === 1 ? 'idea' : 'ideas'} ready for a first look</div></article>
        <article className="dash-panel tools-panel"><div className="panel-heading"><div><h2>Tools in the mix</h2><p>What your team is reaching for.</p></div><span className="panel-icon"><Sparkles size={16} /></span></div><div className="tool-chart">{stats.tools.filter(tool => tool.count > 0).length === 0 ? <div className="chart-empty">Tool preferences will appear once the team shares a use case.</div> : stats.tools.filter(tool => tool.count > 0).map((tool, index) => <div className="tool-chart-row" key={tool.name}><div className="tool-chart-label"><span className={`tool-dot tool-${tool.name.toLowerCase()}`} />{tool.name}<span className="tool-rank">{index === 0 ? 'MOST USED' : ''}</span><strong>{tool.count}</strong></div><div className="bar-track"><span className={`bar-fill ${toolTones[tool.name]}`} style={{ width: `${tool.count / maxToolCount * 100}%` }} /></div></div>)}</div></article>
        <article className="dash-panel dept-panel"><div className="panel-heading"><div><h2>Time back by department</h2><p>Weekly hours from use cases in use.</p></div><span className="panel-icon"><Clock3 size={16} /></span></div><div className="dept-chart">{stats.byDepartment.length === 0 ? <div className="chart-empty">Add departments to see the breakdown.</div> : stats.byDepartment.map((department, index) => <div className="dept-row" key={department.id}><div className="dept-row-heading"><span><span className={`dept-marker dept-marker-${index % 4}`} />{department.name}</span><strong>{department.hours.toLocaleString(undefined, { maximumFractionDigits: 1 })}<small>h</small></strong></div><div className="bar-track"><span className={`bar-fill dept-fill-${index % 4}`} style={{ width: `${department.hours ? Math.max(5, department.hours / maxDepartmentHours * 100) : 0}%` }} /></div></div>)}</div></article>
        <article className="dash-panel recent-panel"><div className="panel-heading"><div><h2>Recently shared</h2><p>New thinking from around the team.</p></div><a className="panel-link" href="/review">All use cases <ArrowUpRight size={14} /></a></div>{items.length === 0 ? <div className="chart-empty">When your team shares use cases, they’ll show up here.</div> : <div className="recent-list">{items.slice(0, 4).map(item => <div className="recent-row" key={item.id}><Avatar name={item.profiles?.full_name} /><div className="recent-info"><strong>{item.title}</strong><span>{item.profiles?.full_name || 'Team member'} · {item.departments?.name}</span></div><span className="recent-hours">{Number(item.hours_saved_per_week)}h <small>/ wk</small></span><StatusBadge status={item.status} /></div>)}</div>}</article>
      </section>
      <div className="dashboard-note"><span className="note-flower"><Sparkles size={14} /></span><span><strong>Progress over perfection.</strong> The best use cases start with a small experiment.</span><span className="note-decoration"><ArrowDownRight size={18} /></span></div>
    </>}
  </>
}
