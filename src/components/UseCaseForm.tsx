import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { AI_TOOLS } from '../lib/types'
import type { Department, UseCase } from '../lib/types'
import { PrimaryButton } from './AppShell'

type Draft = Pick<UseCase, 'title' | 'problem' | 'ai_tool' | 'department_id' | 'hours_saved_per_week'>

export function UseCaseForm({ item, onClose, onSaved }: { item?: UseCase | null; onClose: () => void; onSaved: () => void }) {
  const [departments, setDepartments] = useState<Department[]>([])
  const [draft, setDraft] = useState<Draft>({
    title: item?.title ?? '', problem: item?.problem ?? '', ai_tool: item?.ai_tool ?? 'ChatGPT',
    department_id: item?.department_id ?? '', hours_saved_per_week: item?.hours_saved_per_week ?? 0,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.from('departments').select('id,name').order('name').then(({ data }) => setDepartments((data ?? []) as Department[]))
  }, [])

  const update = (key: keyof Draft, value: string | number) => setDraft(current => ({ ...current, [key]: value }))
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const payload = { ...draft, hours_saved_per_week: Number(draft.hours_saved_per_week) }
    let result
    if (item) {
      result = await supabase.from('use_cases').update(payload).eq('id', item.id)
    } else {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setError('Your session expired. Please sign in again.'); setBusy(false); return }
      result = await supabase.from('use_cases').insert({ ...payload, user_id: user.id })
    }
    setBusy(false)
    if (result.error) { setError(result.error.message); return }
    onSaved()
    onClose()
  }

  return <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="use-case-title">
      <div className="modal-heading"><div><span className="eyebrow">AI USE CASE</span><h2 id="use-case-title">{item ? 'Edit use case' : 'Add a use case'}</h2><p>Share a little about the work AI is helping with.</p></div><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button></div>
      <form onSubmit={event => void submit(event)} className="form-stack">
        <label className="field"><span>Use case title <b>*</b></span><input autoFocus maxLength={100} required placeholder="e.g. Drafting customer follow-ups" value={draft.title} onChange={event => update('title', event.target.value)} /></label>
        <label className="field"><span>What problem does it solve? <b>*</b></span><textarea required rows={4} maxLength={1200} placeholder="Describe the task, and where AI fits into the process…" value={draft.problem} onChange={event => update('problem', event.target.value)} /></label>
        <div className="form-grid"><label className="field"><span>AI tool</span><select value={draft.ai_tool} onChange={event => update('ai_tool', event.target.value)}>{AI_TOOLS.map(tool => <option key={tool}>{tool}</option>)}</select></label><label className="field"><span>Department</span><select required value={draft.department_id} onChange={event => update('department_id', event.target.value)}><option value="" disabled>Select department</option>{departments.map(department => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label></div>
        <label className="field"><span>Hours saved per week <small>Estimate is fine</small></span><div className="input-suffix"><input type="number" required min="0" step="0.25" value={draft.hours_saved_per_week} onChange={event => update('hours_saved_per_week', event.target.value === '' ? 0 : Number(event.target.value))} /><span>hrs / week</span></div></label>
        {error && <div className="inline-error" role="alert">{error}</div>}
        <div className="modal-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><PrimaryButton type="submit" disabled={busy || departments.length === 0}>{busy ? 'Saving…' : item ? 'Save changes' : 'Submit use case'}</PrimaryButton></div>
      </form>
    </section>
  </div>
}
