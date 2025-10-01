"use client";

import { useState, useMemo } from 'react';
import { initialVideos } from '@/lib/data';
import type { Video } from '@/lib/types';
import { Header } from '@/components/header';
import { VideoCard } from '@/components/video-card';
import { Frown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Home() {
  const [videos, setVideos] = useState<Video[]>(initialVideos);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const handleAddVideo = (newVideo: Video) => {
    setVideos(prevVideos => [newVideo, ...prevVideos]);
  };

  const handleDeleteVideo = (videoId: string) => {
    setVideos(prevVideos => prevVideos.filter(video => video.id !== videoId));
    toast({
      title: "Video eliminado",
      description: "El video ha sido eliminado de tu colección.",
    });
  };

  const filteredVideos = useMemo(() => {
    if (!searchTerm) return videos;
    const lowercasedTerm = searchTerm.toLowerCase();
    return videos.filter(video =>
      video.title.toLowerCase().includes(lowercasedTerm) ||
      video.tags.some(tag => tag.toLowerCase().includes(lowercasedTerm))
    );
  }, [videos, searchTerm]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header onVideoAdded={handleAddVideo} onSearchChange={setSearchTerm} />
      <main className="flex-1 container mx-auto px-4 py-8">
        {filteredVideos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredVideos.map((video) => (
              <VideoCard key={video.id} video={video} onDelete={handleDeleteVideo} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center text-muted-foreground mt-20">
            <Frown className="w-16 h-16 mb-4" />
            <h2 className="text-2xl font-bold font-headline">No videos found</h2>
            <p className="max-w-md">Try a different search term or add a new video to your collection.</p>
          </div>
        )}
      </main>
    </div>
  );
}
