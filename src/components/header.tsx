import { PlaySquare, Search } from 'lucide-react';
import { AddVideoDialog } from './add-video-dialog';
import type { Video } from '@/lib/types';
import { Input } from './ui/input';

interface HeaderProps {
    onVideoAdded: (video: Video) => void;
    onSearchChange: (term: string) => void;
}

export function Header({ onVideoAdded, onSearchChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <div className="flex items-center gap-2">
                <PlaySquare className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-bold font-headline text-foreground">
                    TubeShelf
                </h1>
            </div>
            <div className="flex items-center gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search..."
                        className="pl-10 w-40 md:w-64"
                        onChange={(e) => onSearchChange(e.target.value)}
                        aria-label="Search by title or tags"
                    />
                </div>
                <AddVideoDialog onVideoAdded={onVideoAdded} />
            </div>
        </div>
    </header>
  );
}
