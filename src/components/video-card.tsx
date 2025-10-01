import Image from 'next/image';
import type { Video } from '@/lib/types';
import { getYoutubeVideoId } from '@/lib/utils';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Tag, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface VideoCardProps {
  video: Video;
  onDelete: (id: string) => void;
}

export function VideoCard({ video, onDelete }: VideoCardProps) {
  const videoId = getYoutubeVideoId(video.url);
  const imageUrl = videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : `https://picsum.photos/seed/${video.id}/480/270`;

  return (
    <Card className="flex flex-col overflow-hidden transition-shadow duration-300 ease-in-out hover:shadow-lg rounded-lg">
      <CardHeader className="p-0 relative">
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
      <CardFooter className="p-4 pt-0 flex justify-between items-end">
        {video.tags.length > 0 ? (
          <div className="flex flex-wrap gap-2 items-center">
            <Tag className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            {video.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="font-normal bg-secondary hover:bg-secondary/80">
                {tag}
              </Badge>
            ))}
          </div>
        ) : <div />}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete video</span>
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the video
                from your shelf.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => onDelete(video.id)}
                className="bg-destructive hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}
