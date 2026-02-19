import { Head, router, usePage } from '@inertiajs/react';
import {
    Trash2,
    RotateCcw,
    MoreVertical,
    Clock,
    Folder,
    AlertTriangle,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { trash, notes } from '@/routes';
import {
    trash as trashNotes,
    restore as restoreNote,
    forceDelete as forceDeleteNote,
    emptyTrash as emptyTrashAction,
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
        title: 'Trash',
        href: trash.url(),
    },
];

interface TrashedNote {
    id: number;
    title: string;
    excerpt: string;
    deleted_at: string;
    folder?: string;
    permanently_deleting_in: number;
}

interface PageProps {
    notes: TrashedNote[];
    [key: string]: unknown;
}

export default function TrashIndex() {
    const { props } = usePage<PageProps>();
    const notesData = props.notes || [];

    const handleRestore = (noteId: number) => {
        router.post(restoreNote({ noteId }));
    };

    const handlePermanentDelete = (noteId: number) => {
        if (
            confirm(
                'Are you sure you want to permanently delete this note? This action cannot be undone.',
            )
        ) {
            router.delete(forceDeleteNote({ noteId }));
        }
    };

    const handleEmptyTrash = () => {
        if (
            confirm(
                'Are you sure you want to permanently delete all items in trash? This action cannot be undone.',
            )
        ) {
            router.delete(emptyTrashAction());
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Trash" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Trash
                        </h1>
                        <p className="text-muted-foreground">
                            Deleted notes are kept for 30 days before permanent
                            deletion.
                        </p>
                    </div>
                    {notesData.length > 0 && (
                        <Button
                            variant="destructive"
                            onClick={handleEmptyTrash}
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Empty Trash
                        </Button>
                    )}
                </div>

                <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-950">
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                        <div>
                            <p className="font-medium text-yellow-800 dark:text-yellow-200">
                                Items in trash are automatically deleted after
                                30 days
                            </p>
                            <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                You can restore them anytime before then.
                            </p>
                        </div>
                    </div>
                </div>

                {notesData.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                        <Trash2 className="mb-4 h-12 w-12 opacity-50" />
                        <p>Trash is empty</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {notesData.map((note) => (
                            <Card
                                key={note.id}
                                className="group cursor-pointer opacity-80 transition-colors hover:border-primary/50"
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center gap-2">
                                                <Trash2 className="h-4 w-4 text-muted-foreground" />
                                                <h3 className="font-semibold">
                                                    {note.title}
                                                </h3>
                                                <Badge
                                                    variant="outline"
                                                    className="border-yellow-300 text-xs text-yellow-600"
                                                >
                                                    {
                                                        note.permanently_deleting_in
                                                    }{' '}
                                                    days left
                                                </Badge>
                                            </div>
                                            <p className="line-clamp-2 text-sm text-muted-foreground">
                                                {note.excerpt}
                                            </p>
                                            <div className="flex items-center gap-2 pt-1">
                                                {note.folder && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="text-xs"
                                                    >
                                                        <Folder className="mr-1 h-3 w-3" />
                                                        {note.folder}
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8"
                                                >
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handleRestore(note.id)
                                                    }
                                                >
                                                    <RotateCcw className="mr-2 h-4 w-4" />
                                                    Restore
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    className="text-destructive"
                                                    onClick={() =>
                                                        handlePermanentDelete(
                                                            note.id,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete Permanently
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                    <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                                        <Trash2 className="h-3 w-3" />
                                        Deleted {note.deleted_at}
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
