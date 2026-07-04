-- StudioFlow Phase 6 — Portfolio release utilities
-- Run this AFTER phase_3_workspace_foundation.sql and phase_5_core_workflow.sql.
-- This script is safe to run once per Supabase project.

create or replace function public.seed_portfolio_demo_data(
  target_organization_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_id uuid := auth.uid();
  existing_record_count integer := 0;
  northstar_client_id uuid;
  loom_client_id uuid;
  elevate_client_id uuid;
  northstar_project_id uuid;
  loom_project_id uuid;
  elevate_project_id uuid;
begin
  if actor_id is null then
    raise exception using message = 'You must be signed in.';
  end if;

  if not public.is_organization_admin(target_organization_id) then
    raise exception using message = 'Only workspace owners and admins can load portfolio demo data.';
  end if;

  select
    (select count(*) from public.clients where organization_id = target_organization_id)
    + (select count(*) from public.projects where organization_id = target_organization_id)
    + (select count(*) from public.tasks where organization_id = target_organization_id)
    + (select count(*) from public.deliverables where organization_id = target_organization_id)
  into existing_record_count;

  if existing_record_count > 0 then
    return jsonb_build_object(
      'created', false,
      'message', 'Demo data is only available for an empty workspace so existing work is never changed.'
    );
  end if;

  insert into public.clients (
    organization_id,
    name,
    contact_name,
    email,
    phone,
    status,
    notes,
    created_by
  )
  values (
    target_organization_id,
    'Northstar Coffee',
    'Ayesha Khan',
    'ayesha@northstarcoffee.example',
    '+92 300 555 0120',
    'active',
    'Brand and e-commerce client. Weekly delivery review on Thursdays.',
    actor_id
  )
  returning id into northstar_client_id;

  insert into public.clients (
    organization_id,
    name,
    contact_name,
    email,
    phone,
    status,
    notes,
    created_by
  )
  values (
    target_organization_id,
    'Loom & Form',
    'Sara Iqbal',
    'sara@loomandform.example',
    '+92 321 555 0191',
    'active',
    'Product launch campaign with a focused social and landing-page rollout.',
    actor_id
  )
  returning id into loom_client_id;

  insert into public.clients (
    organization_id,
    name,
    contact_name,
    email,
    phone,
    status,
    notes,
    created_by
  )
  values (
    target_organization_id,
    'Elevate Consulting',
    'Hassan Ahmed',
    'hassan@elevateconsulting.example',
    '+92 333 555 0177',
    'lead',
    'Discovery complete. Preparing website and positioning proposal.',
    actor_id
  )
  returning id into elevate_client_id;

  insert into public.projects (
    organization_id,
    client_id,
    name,
    description,
    status,
    priority,
    due_date,
    created_by
  )
  values (
    target_organization_id,
    northstar_client_id,
    'E-commerce redesign',
    'A conversion-focused storefront refresh with product storytelling, a faster discovery flow, and reusable campaign pages.',
    'active',
    'high',
    current_date + 12,
    actor_id
  )
  returning id into northstar_project_id;

  insert into public.projects (
    organization_id,
    client_id,
    name,
    description,
    status,
    priority,
    due_date,
    created_by
  )
  values (
    target_organization_id,
    loom_client_id,
    'Spring collection launch',
    'Landing page, campaign assets, and launch operations for the new seasonal collection.',
    'planning',
    'medium',
    current_date + 21,
    actor_id
  )
  returning id into loom_project_id;

  insert into public.projects (
    organization_id,
    client_id,
    name,
    description,
    status,
    priority,
    due_date,
    created_by
  )
  values (
    target_organization_id,
    elevate_client_id,
    'Consulting website discovery',
    'Website strategy and page architecture for a consulting firm repositioning its service offering.',
    'on_hold',
    'low',
    current_date + 35,
    actor_id
  )
  returning id into elevate_project_id;

  insert into public.tasks (
    organization_id,
    project_id,
    title,
    description,
    status,
    priority,
    due_date,
    created_by
  )
  values
    (
      target_organization_id,
      northstar_project_id,
      'Finalize product category structure',
      'Confirm customer paths, naming, and category ordering before UI implementation.',
      'completed',
      'high',
      current_date - 2,
      actor_id
    ),
    (
      target_organization_id,
      northstar_project_id,
      'Build homepage collection modules',
      'Implement campaign cards and merchandising blocks for the homepage.',
      'in_progress',
      'high',
      current_date + 3,
      actor_id
    ),
    (
      target_organization_id,
      northstar_project_id,
      'Prepare responsive QA checklist',
      'Verify key storefront paths on mobile, tablet, and desktop breakpoints.',
      'todo',
      'medium',
      current_date + 7,
      actor_id
    ),
    (
      target_organization_id,
      loom_project_id,
      'Confirm launch messaging',
      'Align product story, campaign headings, and key calls to action.',
      'in_progress',
      'medium',
      current_date + 8,
      actor_id
    ),
    (
      target_organization_id,
      loom_project_id,
      'Create launch timeline',
      'Prepare the internal timeline for content, design, review, and launch day.',
      'todo',
      'medium',
      current_date + 11,
      actor_id
    ),
    (
      target_organization_id,
      elevate_project_id,
      'Schedule strategy handoff',
      'Confirm client availability before finalizing the architecture workshop.',
      'todo',
      'low',
      current_date + 14,
      actor_id
    );

  insert into public.deliverables (
    organization_id,
    project_id,
    title,
    description,
    status,
    due_date,
    created_by
  )
  values
    (
      target_organization_id,
      northstar_project_id,
      'Homepage design direction',
      'High-fidelity homepage concept for the e-commerce redesign.',
      'in_review',
      current_date + 2,
      actor_id
    ),
    (
      target_organization_id,
      northstar_project_id,
      'Product-card component library',
      'Reusable product card states for grids, promotions, and quick purchase paths.',
      'approved',
      current_date - 1,
      actor_id
    ),
    (
      target_organization_id,
      loom_project_id,
      'Spring campaign landing page',
      'First landing-page composition for the spring collection release.',
      'draft',
      current_date + 9,
      actor_id
    ),
    (
      target_organization_id,
      elevate_project_id,
      'Website architecture proposal',
      'Proposed information architecture and website page map.',
      'changes_requested',
      current_date + 16,
      actor_id
    );

  return jsonb_build_object(
    'created', true,
    'message', 'Portfolio demo data is ready. You can now capture polished dashboard screenshots.'
  );
end;
$$;

revoke all on function public.seed_portfolio_demo_data(uuid) from public;
grant execute on function public.seed_portfolio_demo_data(uuid) to authenticated;
