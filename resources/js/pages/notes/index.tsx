import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import {
    Plus,
    Star,
    MoreVertical,
    Clock,
    Folder,
    Tag,
    Lock,
    Paperclip,
    Search,
    Pencil,
    Trash2,
    Archive,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { notes, folders, tags } from '@/routes';
import {
    index as notesIndex,
    store as notesStore,
    show as notesShow,
    update as notesUpdate,
    destroy as notesDestroy,
    pin as notesPin,
    lock as notesLock,
    archive as notesArchive,
} from '@/actions/App/Http/Controllers/NoteController';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RichTextEditor } from '@/components/ui/rich-text-editor';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Notes',
        href: notes(),
    },
];

interface Note {
    id: number;
    title: string;
    excerpt: string;
    content?: string;
    updated_at: string;
    is_pinned: boolean;
    is_locked: boolean;
    is_archived: boolean;
    has_attachments: boolean;
    folder?: string;
    tags: string[];
    tag_ids: number[];
}

interface Filters {
    search?: string;
    filter?: string;
}

interface PageProps {
    notes: Note[];
    filters: Filters;
    folders: { id: number; name: string }[];
    allTags: { id: number; name: string; color: string }[];
    [key: string]: unknown;
}

export default function NotesIndex() {
    const { props } = usePage<PageProps>();
    const notesData = props.notes || [];
    const filters = props.filters || {};
    const foldersData = props.folders || [];
    const allTagsData = props.allTags || [];

    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [activeFilter, setActiveFilter] = useState(filters.filter || 'all');
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [editingNote, setEditingNote] = useState<Note | null>(null);
    const [newNote, setNewNote] = useState({
        title: '',
        content: '',
        folder_id: '',
        tag_ids: [] as number[],
        is_pinned: false,
    });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(
            notesIndex({
                query: { search: searchQuery, filter: activeFilter },
            }),
        );
    };

    const handleFilterChange = (filter: string) => {
        setActiveFilter(filter);
        router.get(notesIndex({ query: { search: searchQuery, filter } }));
    };

    const handleCreateNote = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(
            notesStore(),
            {
                ...newNote,
                folder_id: newNote.folder_id || null,
            },
            {
                onSuccess: () => {
                    setIsCreateDialogOpen(false);
                    setNewNote({
                        title: '',
                        content: '',
                        folder_id: '',
                        tag_ids: [],
                        is_pinned: false,
                    });
                    router.reload({ only: ['notes'] });
                },
            },
        );
    };

    const handleEditNote = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingNote) return;
        router.patch(
            notesUpdate({ note: editingNote.id }),
            {
                title: editingNote.title,
                content: editingNote.content,
                tag_ids: editingNote.tag_ids,
                is_pinned: editingNote.is_pinned,
            },
            {
                onSuccess: () => setEditingNote(null),
            },
        );
    };

    const handleDeleteNote = (noteId: number) => {
        if (confirm('Are you sure you want to delete this note?')) {
            router.delete(notesDestroy({ note: noteId }));
        }
    };

    const handlePinNote = (noteId: number) => {
        router.post(notesPin({ note: noteId }));
    };

    const handleLockNote = (noteId: number) => {
        router.post(notesLock({ note: noteId }));
    };

    const handleArchiveNote = (noteId: number) => {
        router.post(notesArchive({ note: noteId }));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Notes" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Notes
                        </h1>
                        <p className="text-muted-foreground">
                            Manage all your notes in one place.
                        </p>
                    </div>
                    <Dialog
                        open={isCreateDialogOpen}
                        onOpenChange={setIsCreateDialogOpen}
                    >
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                New Note
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleCreateNote}>
                                <DialogHeader>
                                    <DialogTitle>Create New Note</DialogTitle>
                                    <DialogDescription>
                                        Create a new note to organize your
                                        thoughts.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="title">Title</Label>
                                        <Input
                                            id="title"
                                            value={newNote.title}
                                            onChange={(e) =>
                                                setNewNote({
                                                    ...newNote,
                                                    title: e.target.value,
                                                })
                                            }
                                            placeholder="Note title"
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Content</Label>
                                        <RichTextEditor
                                            content={newNote.content}
                                            onChange={(content) =>
                                                setNewNote({
                                                    ...newNote,
                                                    content,
                                                })
                                            }
                                            placeholder="Write your note here..."
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="folder">Folder</Label>
                                        <Select
                                            value={newNote.folder_id}
                                            onValueChange={(value) =>
                                                setNewNote({
                                                    ...newNote,
                                                    folder_id: value,
                                                })
                                            }
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a folder" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {foldersData.map((folder) => (
                                                    <SelectItem
                                                        key={folder.id}
                                                        value={String(
                                                            folder.id,
                                                        )}
                                                    >
                                                        {folder.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Tags</Label>
                                        <div className="flex flex-wrap gap-2">
                                            {allTagsData.map((tag) => (
                                                <button
                                                    key={tag.id}
                                                    type="button"
                                                    className={`flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition-colors ${
                                                        newNote.tag_ids.includes(
                                                            tag.id,
                                                        )
                                                            ? 'bg-primary text-primary-foreground'
                                                            : 'bg-muted hover:bg-muted/80'
                                                    }`}
                                                    onClick={() => {
                                                        const newTagIds =
                                                            newNote.tag_ids.includes(
                                                                tag.id,
                                                            )
                                                                ? newNote.tag_ids.filter(
                                                                      (id) =>
                                                                          id !==
                                                                          tag.id,
                                                                  )
                                                                : [
                                                                      ...newNote.tag_ids,
                                                                      tag.id,
                                                                  ];
                                                        setNewNote({
                                                            ...newNote,
                                                            tag_ids: newTagIds,
                                                        });
                                                    }}
                                                >
                                                    #{tag.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id="pin-create"
                                            checked={newNote.is_pinned}
                                            onChange={(e) =>
                                                setNewNote({
                                                    ...newNote,
                                                    is_pinned: e.target.checked,
                                                })
                                            }
                                            className="h-4 w-4"
                                        />
                                        <Label
                                            htmlFor="pin-create"
                                            className="font-normal"
                                        >
                                            Pin this note
                                        </Label>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit">Create Note</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <form
                    onSubmit={handleSearch}
                    className="flex items-center gap-4"
                >
                    <div className="relative max-w-sm flex-1">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search notes..."
                            className="pl-10"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant={
                                activeFilter === 'all' ? 'default' : 'outline'
                            }
                            size="sm"
                            onClick={() => handleFilterChange('all')}
                        >
                            All
                        </Button>
                        <Button
                            type="button"
                            variant={
                                activeFilter === 'pinned' ? 'default' : 'ghost'
                            }
                            size="sm"
                            onClick={() => handleFilterChange('pinned')}
                        >
                            Pinned
                        </Button>
                        <Button
                            type="button"
                            variant={
                                activeFilter === 'archived'
                                    ? 'default'
                                    : 'ghost'
                            }
                            size="sm"
                            onClick={() => handleFilterChange('archived')}
                        >
                            Archived
                        </Button>
                    </div>
                </form>

                {notesData.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                        <p>No notes found. Create your first note!</p>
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
                                                {note.is_pinned && (
                                                    <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                                                )}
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
                                                        router.get(
                                                            notesShow({
                                                                note: note.id,
                                                            }),
                                                        )
                                                    }
                                                >
                                                    Open
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        setEditingNote(note)
                                                    }
                                                >
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handlePinNote(note.id)
                                                    }
                                                >
                                                    <Star className="mr-2 h-4 w-4" />
                                                    {note.is_pinned
                                                        ? 'Unpin'
                                                        : 'Pin'}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handleLockNote(note.id)
                                                    }
                                                >
                                                    <Lock className="mr-2 h-4 w-4" />
                                                    {note.is_locked
                                                        ? 'Unlock'
                                                        : 'Lock'}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handleArchiveNote(
                                                            note.id,
                                                        )
                                                    }
                                                >
                                                    <Archive className="mr-2 h-4 w-4" />
                                                    {note.is_archived
                                                        ? 'Unarchive'
                                                        : 'Archive'}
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

                {editingNote && (
                    <Dialog
                        open={!!editingNote}
                        onOpenChange={(open) => !open && setEditingNote(null)}
                    >
                        <DialogContent>
                            <form onSubmit={handleEditNote}>
                                <DialogHeader>
                                    <DialogTitle>Edit Note</DialogTitle>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="edit-title">
                                            Title
                                        </Label>
                                        <Input
                                            id="edit-title"
                                            value={editingNote.title}
                                            onChange={(e) =>
                                                setEditingNote({
                                                    ...editingNote,
                                                    title: e.target.value,
                                                })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Content</Label>
                                        <RichTextEditor
                                            content={editingNote.content || ''}
                                            onChange={(content) =>
                                                setEditingNote({
                                                    ...editingNote,
                                                    content,
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Tags</Label>
                                        <div className="flex flex-wrap gap-2">
                                            {allTagsData.map((tag) => (
                                                <button
                                                    key={tag.id}
                                                    type="button"
                                                    className={`flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition-colors ${
                                                        (
                                                            editingNote.tag_ids ||
                                                            []
                                                        ).includes(tag.id)
                                                            ? 'bg-primary text-primary-foreground'
                                                            : 'bg-muted hover:bg-muted/80'
                                                    }`}
                                                    onClick={() => {
                                                        const currentTagIds =
                                                            editingNote.tag_ids ||
                                                            [];
                                                        const newTagIds =
                                                            currentTagIds.includes(
                                                                tag.id,
                                                            )
                                                                ? currentTagIds.filter(
                                                                      (id) =>
                                                                          id !==
                                                                          tag.id,
                                                                  )
                                                                : [
                                                                      ...currentTagIds,
                                                                      tag.id,
                                                                  ];
                                                        setEditingNote({
                                                            ...editingNote,
                                                            tag_ids: newTagIds,
                                                        });
                                                    }}
                                                >
                                                    #{tag.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id="pin-edit"
                                            checked={
                                                editingNote.is_pinned || false
                                            }
                                            onChange={(e) =>
                                                setEditingNote({
                                                    ...editingNote,
                                                    is_pinned: e.target.checked,
                                                })
                                            }
                                            className="h-4 w-4"
                                        />
                                        <Label
                                            htmlFor="pin-edit"
                                            className="font-normal"
                                        >
                                            Pin this note
                                        </Label>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit">Save Changes</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}
            </div>
        </AppLayout>
    );
}
