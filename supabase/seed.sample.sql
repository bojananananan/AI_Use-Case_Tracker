-- Run once after creating the demo manager and setting profiles.role = 'manager'.
-- Creates ten sample use cases across at least three departments for dashboard review.
do $$
declare
  sample_manager uuid;
begin
  select id into sample_manager from public.profiles where role = 'manager' order by created_at limit 1;
  if sample_manager is null then
    raise exception 'Create a manager profile first, then run this seed.';
  end if;

  insert into public.use_cases (user_id, title, problem, ai_tool, department_id, hours_saved_per_week, status, manager_comment)
  select sample_manager, row_data.title, row_data.problem, row_data.ai_tool,
         (select id from public.departments where name = row_data.department),
         row_data.hours, row_data.status, row_data.comment
  from (values
    ('Drafting customer follow-ups', 'Turn call notes into clear next-step emails.', 'ChatGPT', 'Sales', 3.5::numeric, 'In use', 'Strong time savings; keep checking facts.'),
    ('Preparing account briefs', 'Summarize public account context before meetings.', 'Claude', 'Sales', 2.0::numeric, 'In use', null::text),
    ('Campaign variations', 'Generate first-pass headline and copy alternatives.', 'ChatGPT', 'Marketing', 4.0::numeric, 'In use', null::text),
    ('Survey theme analysis', 'Group open-text survey responses into themes.', 'Gemini', 'Marketing', 2.5::numeric, 'Testing', 'Review sample outputs before wider use.'),
    ('Monthly close checklist', 'Explain unusual movements in a draft checklist.', 'Copilot', 'Finance', 1.5::numeric, 'Idea', null::text),
    ('Invoice exception triage', 'Sort exceptions for analyst review.', 'Other', 'Finance', 3.0::numeric, 'Testing', null::text),
    ('Onboarding guide drafts', 'Create role-specific onboarding outlines.', 'Claude', 'People', 2.0::numeric, 'In use', null::text),
    ('Policy question summaries', 'Draft plain-language answers from internal policies.', 'ChatGPT', 'People', 1.0::numeric, 'Rejected', 'Source citations were not reliable enough.'),
    ('Incident handoff summaries', 'Condense incident notes into a handoff format.', 'Copilot', 'IT', 2.0::numeric, 'In use', null::text),
    ('Knowledge base cleanup', 'Suggest tags and summaries for stale internal pages.', 'Gemini', 'Operations', 3.0::numeric, 'Idea', null::text)
  ) as row_data(title, problem, ai_tool, department, hours, status, comment)
  where exists (select 1 from public.departments d where d.name = row_data.department)
    and not exists (
      select 1 from public.use_cases existing
      where existing.user_id = sample_manager and existing.title = row_data.title
    );
end $$;
