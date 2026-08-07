import { auth } from './firebase';
import { checkRateLimit } from './rate-limit';

const RATE_LIMIT = 20;

export interface YouTubeVideo {
  title: string;
  videoId: string;
  thumbnail: string;
  channel: string;
}

export async function searchYouTube(query: string): Promise<YouTubeVideo[]> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('User not authenticated.');
  }

  const rateLimitResult = await checkRateLimit(currentUser.uid, 'youtube', RATE_LIMIT);
  if (!rateLimitResult.allowed) {
    throw new Error('Too many requests. Please wait before trying again.');
  }

  const apiKey = process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error('API key not configured');
  }

  const searchQuery = `${query} educational explained`;
  const url = `https://www.googleapis.com/youtube/v3/search?key=${apiKey}&q=${encodeURIComponent(searchQuery)}&part=snippet&type=video&maxResults=3&videoCategoryId=27&safeSearch=strict`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('YouTube API request failed');
  }

  const data = await response.json();

  return (
    data.items?.map((item: {
      snippet: { title: string; thumbnails: { medium: { url: string } }; channelTitle: string };
      id: { videoId: string };
    }) => ({
      title: item.snippet.title,
      videoId: item.id.videoId,
      thumbnail: item.snippet.thumbnails.medium.url,
      channel: item.snippet.channelTitle,
    })) || []
  );
}
