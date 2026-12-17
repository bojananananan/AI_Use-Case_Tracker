export type Role = 'employee' | 'manager'
export type Status = 'Idea' | 'Testing' | 'In use' | 'Rejected'
export type AiTool = 'ChatGPT' | 'Claude' | 'Copilot' | 'Gemini' | 'Other'

export type Department = { id: string; name: string }
export type Profile = {
  id: string
  full_name: string
  department_id: string | null
  role: Role
  created_at: string
}

export type UseCase = {
  id: string
  user_id: string
  title: string
  problem: string
  ai_tool: AiTool
  department_id: string
  hours_saved_per_week: number
  status: Status
  manager_comment: string | null
  created_at: string
  updated_at: string
  profiles?: { full_name: string } | null
  departments?: { name: string } | null
}

export const AI_TOOLS: AiTool[] = ['ChatGPT', 'Claude', 'Copilot', 'Gemini', 'Other']
export const STATUSES: Status[] = ['Idea', 'Testing', 'In use', 'Rejected']
