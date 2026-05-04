export interface Influencer {
  id: string;
  created_at: string;
  name: string;
  instagram_handle: string | null;
  tiktok_handle: string | null;
  youtube_handle: string | null;
  youtube_channel_id: string | null;
  photo_url: string | null;
  niche: string | null;
  contract_value: number;
  notes: string | null;
  ig_followers: number | null;
  ig_avg_views: number | null;
  ig_engagement_rate: number | null;
  ig_metrics_updated_at: string | null;
  tt_followers: number | null;
  tt_avg_views: number | null;
  tt_engagement_rate: number | null;
  tt_metrics_updated_at: string | null;
  yt_subscribers: number | null;
  yt_total_views: number | null;
  yt_video_count: number | null;
  yt_avg_views: number | null;
  yt_metrics_updated_at: string | null;
  contract_deliverables?: ContractDeliverable[];
}

export interface ContractDeliverable {
  id: string;
  influencer_id: string;
  platform: 'instagram' | 'tiktok' | 'youtube';
  content_type: string;
  quantity: number;
  description: string | null;
}

export interface Proposal {
  id: string;
  created_at: string;
  client_name: string;
  client_company: string | null;
  client_email: string | null;
  client_phone: string | null;
  title: string;
  pricing_model: 'individual' | 'package';
  package_price: number | null;
  agency_fee_percent: number | null;
  valid_until: string | null;
  status: 'draft' | 'sent' | 'accepted' | 'rejected';
  notes: string | null;
  total_cost: number | null;
  total_charge: number | null;
  proposal_influencers?: ProposalInfluencer[];
}

export interface ProposalInfluencer {
  id: string;
  proposal_id: string;
  influencer_id: string;
  charge_value: number;
  notes: string | null;
  influencer?: Influencer;
  proposal_deliverables?: ProposalDeliverable[];
}

export interface ProposalDeliverable {
  id: string;
  proposal_influencer_id: string;
  contract_deliverable_id: string;
  quantity: number;
  contract_deliverable?: ContractDeliverable;
}

export type Platform = 'instagram' | 'tiktok' | 'youtube';

export const PLATFORMS: { value: Platform; label: string }[] = [
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'youtube', label: 'YouTube' },
];

export const CONTENT_TYPES: Record<Platform, string[]> = {
  instagram: ['Reels', 'Story', 'Feed Post', 'Live'],
  tiktok: ['Vídeo TikTok', 'Live TikTok'],
  youtube: ['Vídeo', 'Short', 'Live YouTube'],
};

export const NICHES = [
  'Moda',
  'Lifestyle',
  'Fitness',
  'Beleza',
  'Gastronomia',
  'Entretenimento',
  'Tecnologia',
  'Educação',
  'Outro',
];
