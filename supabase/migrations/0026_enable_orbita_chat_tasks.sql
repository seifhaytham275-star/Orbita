-- Orbita Chat stores conversations in agent_tasks using a dedicated Chatbot task type.
-- The original table constraint only allowed the six specialist agents, so every Chatbot
-- insert was rejected before the OpenRouter request could run.
alter table public.agent_tasks
  drop constraint if exists agent_tasks_agent_name_check;

alter table public.agent_tasks
  add constraint agent_tasks_agent_name_check
  check (agent_name in ('Ledger','Echo','Pulse','Stock','Reach','Insight','Studio','Chatbot'));

-- Org members may complete only their own Orbita Chat task records. Specialist-agent
-- task updates remain restricted by the existing owner/manager policy.
drop policy if exists "requesters update own Orbita Chat tasks" on public.agent_tasks;
create policy "requesters update own Orbita Chat tasks"
on public.agent_tasks
for update
to authenticated
using (
  requested_by = auth.uid()
  and agent_name = 'Chatbot'
  and public.is_org_member(organization_id)
)
with check (
  requested_by = auth.uid()
  and agent_name = 'Chatbot'
  and public.is_org_member(organization_id)
);
