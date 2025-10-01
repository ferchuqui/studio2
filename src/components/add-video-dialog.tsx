"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Video } from '@/lib/types';
import { useState } from "react";
import { getYoutubeVideoId } from "@/lib/utils";
import { suggestTags } from "@/ai/flows/tag-video-flow";

const formSchema = z.object({
  title: z.string().optional(),
  url: z.string().url().refine((url) => {
    return url.includes("youtube.com") || url.includes("youtu.be");
  }, {
    message: "Please enter a valid YouTube URL.",
  }),
  tags: z.string().optional(),
});

type AddVideoFormValues = z.infer<typeof formSchema>;

interface AddVideoDialogProps {
  onVideoAdded: (video: Video) => void;
}

async function getYouTubeVideoMeta(videoUrl: string): Promise<{ title: string; description: string }> {
  try {
    const videoId = getYoutubeVideoId(videoUrl);
    if (!videoId) return { title: '', description: '' };
    
    // We use a CORS proxy to fetch the YouTube page data client-side.
    const response = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}`);
    const text = await response.text();
    
    const titleMatch = text.match(/<title>(.*?)<\/title>/);
    let title = titleMatch ? titleMatch[1].replace(' - YouTube', '') : 'Untitled';

    const descriptionMatch = text.match(/<meta name="description" content="(.*?)">/);
    let description = descriptionMatch ? descriptionMatch[1] : '';

    // Some titles have encoded characters
    const tempElement = document.createElement('div');
    tempElement.innerHTML = title;
    title = tempElement.innerText;
    
    tempElement.innerHTML = description;
    description = tempElement.innerText;

    return { title, description };
  } catch (error) {
    console.error("Error fetching YouTube meta:", error);
    return { title: "", description: "" };
  }
}

export function AddVideoDialog({ onVideoAdded }: AddVideoDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const { toast } = useToast();

  const form = useForm<AddVideoFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      url: "",
      tags: "",
    },
  });

  const handleSuggestTags = async () => {
    const url = form.getValues("url");
    if (!url) {
      toast({
        title: "URL requerida",
        description: "Por favor, introduce primero una URL de YouTube.",
        variant: "destructive",
      });
      return;
    }

    setIsSuggesting(true);
    try {
      let title = form.getValues("title");
      let description = '';

      if (!title) {
        const meta = await getYouTubeVideoMeta(url);
        title = meta.title;
        description = meta.description;
        form.setValue("title", title, { shouldValidate: true });
      } else if (!description) {
         const meta = await getYouTubeVideoMeta(url);
         description = meta.description;
      }
      
      if (!title) {
        toast({
          title: "No se pudo obtener el título",
          description: "No pudimos obtener el título del video para sugerir etiquetas.",
          variant: "destructive",
        });
        return;
      }

      const { tags } = await suggestTags({ videoTitle: title, videoDescription: description });
      form.setValue("tags", tags.join(", "), { shouldValidate: true });

    } catch (error) {
      console.error("Error suggesting tags:", error);
      toast({
        title: "Error al sugerir etiquetas",
        description: "Hubo un problema al generar las etiquetas. Por favor, inténtalo de nuevo.",
        variant: "destructive",
      });
    } finally {
      setIsSuggesting(false);
    }
  };


  async function onSubmit(values: AddVideoFormValues) {
    setIsSubmitting(true);

    let videoTitle = values.title;
    let videoTags = values.tags ? values.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [];
    
    try {
      const meta = await getYouTubeVideoMeta(values.url);

      if (!videoTitle) {
        videoTitle = meta.title || "Untitled";
      }

      if (videoTags.length === 0) {
        const { tags } = await suggestTags({ videoTitle, videoDescription: meta.description });
        videoTags = tags;
      }

      const newVideo: Video = {
        id: crypto.randomUUID(),
        title: videoTitle,
        url: values.url,
        tags: videoTags,
      };
      onVideoAdded(newVideo);
      
      toast({
        title: "¡Éxito!",
        description: "Tu video ha sido añadido a TubeShelf.",
      });

      setOpen(false);
      form.reset();
    } catch (error) {
        console.error("Failed to add video", error);
        toast({
            title: "Error al añadir video",
            description: "No se pudo obtener la información del video. Por favor, inténtalo de nuevo.",
            variant: "destructive"
        })
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      if (!isOpen) {
        form.reset();
      }
      setOpen(isOpen);
    }}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Video
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add a New Video</DialogTitle>
          <DialogDescription>
            Save a new YouTube video to your collection. Fill in the details below.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
             <FormField
              control={form.control}
              name="url"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>YouTube URL</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="https://www.youtube.com/watch?v=..." 
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. My Favorite Design Talk" {...field} />
                  </FormControl>
                  <FormDescription>
                    Leave blank to fetch automatically.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tags</FormLabel>
                   <div className="flex gap-2">
                    <FormControl>
                      <Input placeholder="design, inspiration, tech" {...field} />
                    </FormControl>
                    <Button 
                      type="button" 
                      variant="outline"
                      size="icon"
                      onClick={handleSuggestTags}
                      disabled={isSuggesting}
                      title="Suggest tags with AI"
                    >
                      {isSuggesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                    </Button>
                  </div>
                  <FormDescription>
                    Separate tags with commas, or use AI to suggest them.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                {isSubmitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Save Video
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
