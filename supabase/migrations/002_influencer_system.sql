-- TABELA 1: Influenciadores
create table if not exists influencers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  name text not null,
  instagram_handle text,
  tiktok_handle text,
  youtube_handle text,
  youtube_channel_id text,
  photo_url text,
  niche text,
  contract_value numeric(10, 2) not null,
  notes text,
  ig_followers integer,
  ig_avg_views integer,
  ig_engagement_rate numeric(5,2),
  ig_metrics_updated_at timestamp with time zone,
  tt_followers integer,
  tt_avg_views integer,
  tt_engagement_rate numeric(5,2),
  tt_metrics_updated_at timestamp with time zone,
  yt_subscribers integer,
  yt_total_views bigint,
  yt_video_count integer,
  yt_avg_views integer,
  yt_metrics_updated_at timestamp with time zone
);

-- TABELA 2: Entregáveis do contrato
create table if not exists contract_deliverables (
  id uuid primary key default gen_random_uuid(),
  influencer_id uuid references influencers(id) on delete cascade,
  platform text not null check (platform in ('instagram', 'tiktok', 'youtube')),
  content_type text not null,
  quantity integer not null default 1,
  description text
);

-- TABELA 3: Propostas
create table if not exists proposals (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default now(),
  client_name text not null,
  client_company text,
  client_email text,
  client_phone text,
  title text not null,
  pricing_model text not null check (pricing_model in ('individual', 'package')),
  package_price numeric(10, 2),
  agency_fee_percent numeric(5,2) default 0,
  valid_until date,
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'rejected')),
  notes text,
  total_cost numeric(10,2),
  total_charge numeric(10,2)
);

-- TABELA 4: Influenciadores dentro da proposta
create table if not exists proposal_influencers (
  id uuid primary key default gen_random_uuid(),
  proposal_id uuid references proposals(id) on delete cascade,
  influencer_id uuid references influencers(id) on delete restrict,
  charge_value numeric(10, 2) not null,
  notes text
);

-- TABELA 5: Entregáveis escolhidos para cada influenciador na proposta
create table if not exists proposal_deliverables (
  id uuid primary key default gen_random_uuid(),
  proposal_influencer_id uuid references proposal_influencers(id) on delete cascade,
  contract_deliverable_id uuid references contract_deliverables(id) on delete restrict,
  quantity integer not null default 1
);
