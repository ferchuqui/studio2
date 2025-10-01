"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Loader2 } from 'lucide-react';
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

const formSchema = z.object({
  title: z.string().min(3, {
    message: "Title must be at least 3 characters long.",
  }),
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

// NOTE: This is a simplified, client-side only way to get the video title.
// A more robust solution would use the YouTube Data API on the server.
async function getYouTubeVideoTitle(videoUrl: string): Promise<string> {
  try {
    const videoId = getYoutubeVideoId(videoUrl);
    if (!videoId) return '';
    
    // We use a CORS proxy to fetch the YouTube page data client-side.
    const response = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}`);
    const text = await response.text();
    
    const titleMatch = text.match(/<title>(.*?)<\/title>/);
    let title = titleMatch ? titleMatch[1].replace(' - YouTube', '') : 'Untitled';

    // Some titles have encoded characters
    const tempElement = document.createElement('div');
    tempElement.innerHTML = title;
    title = tempElement.innerText;

    return title;
  } catch (error) {
    console.error("Error fetching YouTube title:", error);
    return "";
  }
}

export function AddVideoDialog({ onVideoAdded }: AddVideoDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<AddVideoFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      url: "",
      tags: "",
    },
  });

  const handleUrlBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const url = e.target.value;
    if (form.getValues('title') || !formSchema.shape.url.safeParse(url).success) {
      return;
    }
    
    const title = await getYouTubeVideoTitle(url);
    if (title) {
      form.setValue('title', title, { shouldValidate: true });
    }
  };

  async function onSubmit(values: AddVideoFormValues) {
    setIsSubmitting(true);
    
    const newVideo: Video = {
      id: crypto.randomUUID(),
      title: values.title,
      url: values.url,
      tags: values.tags ? values.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
    };
    onVideoAdded(newVideo);
    
    toast({
      title: "Success!",
      description: "Your video has been added to TubeShelf.",
    });

    setIsSubmitting(false);
    setOpen(false);
    form.reset();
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
                      onBlur={handleUrlBlur}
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
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. My Favorite Design Talk" {...field} />
                  </FormControl>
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
                  <FormControl>
                    <Input placeholder="design, inspiration, tech" {...field} />
                  </FormControl>
                  <FormDescription>
                    Separate tags with commas.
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
