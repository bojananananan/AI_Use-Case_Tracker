import type { Status } from '../lib/types'

const statusClass: Record<Status, string> = { Idea: 'status-idea', Testing: 'status-testing', 'In use': 'status-inuse', Rejected: 'status-rejected' }
export function StatusBadge({ status }: { status: Status }) {
  return <span className={`status-badge ${statusClass[status]}`}><span />{status}</span>
}
