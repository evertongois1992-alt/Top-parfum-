interface YouTubeMetrics {
  subscribers: number;
  totalViews: number;
  videoCount: number;
  avgViews: number;
}

export async function fetchYouTubeMetrics(channelId: string): Promise<YouTubeMetrics> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('YOUTUBE_API_KEY not configured');
  }

  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${encodeURIComponent(channelId)}&key=${apiKey}`
  );

  if (!res.ok) {
    throw new Error(`YouTube API error: ${res.status}`);
  }

  const data = await res.json();
  if (!data.items || data.items.length === 0) {
    throw new Error('Channel not found');
  }

  const stats = data.items[0].statistics;
  const subscribers = parseInt(stats.subscriberCount, 10) || 0;
  const totalViews = parseInt(stats.viewCount, 10) || 0;
  const videoCount = parseInt(stats.videoCount, 10) || 0;
  const avgViews = videoCount > 0 ? Math.round(totalViews / videoCount) : 0;

  return { subscribers, totalViews, videoCount, avgViews };
}

export async function resolveChannelId(handle: string): Promise<string> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('YOUTUBE_API_KEY not configured');
  }

  const cleanHandle = handle.replace(/^@/, '').replace(/^https?:\/\/(www\.)?youtube\.com\/(c\/|channel\/|@)?/, '').replace(/\/$/, '');

  const searchByHandle = await fetch(
    `https://www.googleapis.com/youtube/v3/channels?part=id&forHandle=${encodeURIComponent(cleanHandle)}&key=${apiKey}`
  );

  if (searchByHandle.ok) {
    const data = await searchByHandle.json();
    if (data.items && data.items.length > 0) {
      return data.items[0].id;
    }
  }

  if (cleanHandle.startsWith('UC') && cleanHandle.length === 24) {
    return cleanHandle;
  }

  throw new Error('Could not resolve YouTube channel ID');
}
