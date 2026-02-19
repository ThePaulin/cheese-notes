import { Head, router, usePage } from '@inertiajs/react';
import {
    Star,
    MoreVertical,
    Clock,
    Folder,
    Tag,
    Lock,
    Paperclip,
    Pin,
    Trash2,
    FileText,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { pinned, notes } from '@/routes';
import {
    pinned as pinnedNotes,
    pin as notesPin,
    destroy as notesDestroy,
} from '@/actions/App/Http/Controllers/NoteController';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Pinned Notes',
        href: pinned.url(),
    },
];

interface Note {
    id: number;
    title: string;
    excerpt: string;
    is_pinned: boolean;
    is_locked: boolean;
    has_attachments: boolean;
    folder?: string;
    tags: string[];
    updated_at: string;
}

interface PageProps {
    notes: Note[];
    [key: string]: unknown;
}

export default function PinnedIndex() {
    const { props } = usePage<PageProps>();
    const notesData = props.notes || [];

    const handleUnpinNote = (noteId: number) => {
        router.post(notesPin({ note: noteId }));
    };

    const handleDeleteNote = (noteId: number) => {
        if (confirm('Are you sure you want to delete this note?')) {
            router.delete(notesDestroy({ note: noteId }));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pinned Notes" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Pinned Notes
                        </h1>
                        <p className="text-muted-foreground">
                            Your most important notes, quick access.
                        </p>
                    </div>
                </div>

                {notesData.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                        <Star className="mb-4 h-12 w-12 opacity-50" />
                        <p>
                            No pinned notes. Pin your important notes for quick
                            access!
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {notesData.map((note) => (
                            <Card
                                key={note.id}
                                className="group cursor-pointer transition-colors hover:border-primary/50"
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                                                {note.is_locked && (
                                                    <Lock className="h-4 w-4 text-muted-foreground" />
                                                )}
                                                {note.has_attachments && (
                                                    <Paperclip className="h-4 w-4 text-muted-foreground" />
                                                )}
                                            </div>
                                            <h3 className="font-semibold">
                                                {note.title}
                                            </h3>
                                            <p className="line-clamp-2 text-sm text-muted-foreground">
                                                {note.excerpt}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-2 pt-2">
                                                {note.folder && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="text-xs"
                                                    >
                                                        <Folder className="mr-1 h-3 w-3" />
                                                        {note.folder}
                                                    </Badge>
                                                )}
                                                {note.tags.map((tag) => (
                                                    <Badge
                                                        key={tag}
                                                        variant="outline"
                                                        className="text-xs"
                                                    >
                                                        <Tag className="mr-1 h-3 w-3" />
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 opacity-0 group-hover:opacity-100"
                                                >
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handleUnpinNote(note.id)
                                                    }
                                                >
                                                    <Pin className="mr-2 h-4 w-4" />
                                                    Unpin
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    className="text-destructive"
                                                    onClick={() =>
                                                        handleDeleteNote(
                                                            note.id,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                    <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                                        <Clock className="h-3 w-3" />
                                        {note.updated_at}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
