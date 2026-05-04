import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase';
import { fetchYouTubeMetrics, resolveChannelId } from '@/lib/youtube-api';

export async function POST(request: NextRequest) {
  try {
    const { influencer_id, youtube_handle } = await request.json();

    if (!influencer_id || !youtube_handle) {
      return NextResponse.json({ error: 'Missing influencer_id or youtube_handle' }, { status: 400 });
    }

    const channelId = await resolveChannelId(youtube_handle);
    const metrics = await fetchYouTubeMetrics(channelId);

    const supabase = createClient();
    const { error } = await supabase
      .from('influencers')
      .update({
        youtube_channel_id: channelId,
        yt_subscribers: metrics.subscribers,
        yt_total_views: metrics.totalViews,
        yt_video_count: metrics.videoCount,
        yt_avg_views: metrics.avgViews,
        yt_metrics_updated_at: new Date().toISOString(),
      })
      .eq('id', influencer_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(metrics);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
