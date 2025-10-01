import Image from 'next/image';
import type { Video } from '@/lib/types';
import { getPlaceholderImage, getYoutubeVideoId } from '@/lib/utils';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Tag } from 'lucide-react';

export function VideoCard({ video }: { video: Video }) {
  const videoId = getYoutubeVideoId(video.url);
  const imageUrl = getPlaceholderImage(videoId);

  return (
    <Card className="flex flex-col overflow-hidden transition-shadow duration-300 ease-in-out hover:shadow-lg rounded-lg">
      <CardHeader className="p-0">
        <a href={video.url} target="_blank" rel="noopener noreferrer" className="block aspect-video w-full relative group">
          <Image
            src={imageUrl}
            alt={`Thumbnail for ${video.title}`}
            fill
            className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
            data-ai-hint="video thumbnail"
          />
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <ExternalLink className="w-12 h-12 text-white/90" />
          </div>
        </a>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-lg font-bold leading-snug">
          <a href={video.url} target="_blank" rel="noopener noreferrer" className="line-clamp-2 hover:text-primary transition-colors">
            {video.title}
          </a>
        </CardTitle>
      </CardContent>
      {video.tags.length > 0 && (
        <CardFooter className="p-4 pt-0">
          <div className="flex flex-wrap gap-2 items-center">
            <Tag className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            {video.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal bg-secondary hover:bg-secondary/80">
                {tag}
              </Badge>
            ))}
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
