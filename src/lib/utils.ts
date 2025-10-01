import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const getYoutubeVideoId = (url: string): string | null => {
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname === "youtu.be") {
      return urlObj.pathname.slice(1);
    }
    if (urlObj.hostname.includes("youtube.com") && urlObj.pathname === "/watch") {
      return urlObj.searchParams.get("v");
    }
    // Handle short URLs
    if (urlObj.hostname.includes("youtube.com") && urlObj.pathname.startsWith("/shorts/")) {
      return urlObj.pathname.split('/shorts/')[1];
    }
    return null;
  } catch (error) {
    return null;
  }
};

const simpleHash = (str: string): number => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash |= 0; // Convert to 32bit integer
    }
    return Math.abs(hash);
};

export const getPlaceholderImage = (videoId: string | null): string => {
    if (videoId) {
        return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
    }
    const seed = simpleHash(videoId || 'default');
    return `https://picsum.photos/seed/${seed}/480/270`;
}
