import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import {
    Plus,
    MoreVertical,
    Tag,
    FileText,
    Clock,
    Pencil,
    Trash2,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { tags, notes } from '@/routes';
import {
    index as tagsIndex,
    store as tagsStore,
    update as tagsUpdate,
    destroy as tagsDestroy,
} from '@/actions/App/Http/Controllers/TagController';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Tags',
        href: tags.url(),
    },
];

interface TagItem {
    id: number;
    name: string;
    color: string;
    note_count: number;
    updated_at: string;
}

interface PageProps {
    tags: TagItem[];
    filters: {
        search?: string;
    };
    [key: string]: unknown;
}

const colorMap: Record<string, string> = {
    purple: 'bg-purple-500',
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    orange: 'bg-orange-500',
    yellow: 'bg-yellow-500',
    pink: 'bg-pink-500',
    cyan: 'bg-cyan-500',
    red: 'bg-red-500',
    gray: 'bg-gray-500',
    slate: 'bg-slate-500',
    amber: 'bg-amber-500',
    indigo: 'bg-indigo-500',
};

const availableColors = [
    'purple',
    'blue',
    'green',
    'orange',
    'yellow',
    'pink',
    'cyan',
    'red',
    'gray',
    'slate',
    'amber',
    'indigo',
];

export default function TagsIndex() {
    const { props } = usePage<PageProps>();
    const tagsData = props.tags || [];
    const filters = props.filters || {};

    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [editingTag, setEditingTag] = useState<TagItem | null>(null);
    const [newTag, setNewTag] = useState({ name: '', color: 'blue' });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(tagsIndex({ query: { search: searchQuery } }));
    };

    const handleCreateTag = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(tagsStore(), newTag, {
            onSuccess: () => {
                setIsCreateDialogOpen(false);
                setNewTag({ name: '', color: 'blue' });
            },
        });
    };

    const handleEditTag = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingTag) return;
        router.patch(
            tagsUpdate({ tag: editingTag.id }),
            {
                name: editingTag.name,
                color: editingTag.color,
            },
            {
                onSuccess: () => setEditingTag(null),
            },
        );
    };

    const handleDeleteTag = (tagId: number) => {
        if (confirm('Are you sure you want to delete this tag?')) {
            router.delete(tagsDestroy({ tag: tagId }));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tags" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Tags
                        </h1>
                        <p className="text-muted-foreground">
                            Organize your notes with tags.
                        </p>
                    </div>
                    <Dialog
                        open={isCreateDialogOpen}
                        onOpenChange={setIsCreateDialogOpen}
                    >
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                New Tag
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleCreateTag}>
                                <DialogHeader>
                                    <DialogTitle>Create New Tag</DialogTitle>
                                    <DialogDescription>
                                        Create a tag to categorize your notes.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            value={newTag.name}
                                            onChange={(
                                                e: React.ChangeEvent<HTMLInputElement>,
                                            ) =>
                                                setNewTag({
                                                    ...newTag,
                                                    name: e.target.value,
                                                })
                                            }
                                            placeholder="Tag name"
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Color</Label>
                                        <div className="flex flex-wrap gap-2">
                                            {availableColors.map((color) => (
                                                <button
                                                    key={color}
                                                    type="button"
                                                    className={`h-8 w-8 rounded-full ${colorMap[color]} ${newTag.color === color ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                                                    onClick={() =>
                                                        setNewTag({
                                                            ...newTag,
                                                            color,
                                                        })
                                                    }
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit">Create Tag</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                <form
                    onSubmit={handleSearch}
                    className="flex items-center gap-4"
                >
                    <Input
                        placeholder="Search tags..."
                        className="max-w-sm"
                        value={searchQuery}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setSearchQuery(e.target.value)
                        }
                    />
                </form>

                {tagsData.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                        <Tag className="mb-4 h-12 w-12 opacity-50" />
                        <p>No tags found. Create your first tag!</p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {tagsData.map((tag) => (
                            <Card
                                key={tag.id}
                                className="group cursor-pointer transition-colors hover:border-primary/50"
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex flex-1 items-center gap-3">
                                            <div
                                                className={`flex h-8 w-8 items-center justify-center rounded-full ${colorMap[tag.color]} bg-opacity-20`}
                                            >
                                                <Tag
                                                    className={`h-4 w-4 text-${tag.color}-500`}
                                                />
                                            </div>
                                            <div className="flex-1 space-y-0.5">
                                                <h3 className="font-semibold">
                                                    #{tag.name}
                                                </h3>
                                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                    <FileText className="h-3 w-3" />
                                                    {tag.note_count} notes
                                                </div>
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
                                                        setEditingTag(tag)
                                                    }
                                                >
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    Rename
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    className="text-destructive"
                                                    onClick={() =>
                                                        handleDeleteTag(tag.id)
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
                                        {tag.updated_at}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {editingTag && (
                    <Dialog
                        open={!!editingTag}
                        onOpenChange={(open) => !open && setEditingTag(null)}
                    >
                        <DialogContent>
                            <form onSubmit={handleEditTag}>
                                <DialogHeader>
                                    <DialogTitle>Edit Tag</DialogTitle>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="edit-name">Name</Label>
                                        <Input
                                            id="edit-name"
                                            value={editingTag.name}
                                            onChange={(
                                                e: React.ChangeEvent<HTMLInputElement>,
                                            ) =>
                                                setEditingTag({
                                                    ...editingTag,
                                                    name: e.target.value,
                                                })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Color</Label>
                                        <div className="flex flex-wrap gap-2">
                                            {availableColors.map((color) => (
                                                <button
                                                    key={color}
                                                    type="button"
                                                    className={`h-8 w-8 rounded-full ${colorMap[color]} ${editingTag.color === color ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                                                    onClick={() =>
                                                        setEditingTag({
                                                            ...editingTag,
                                                            color,
                                                        })
                                                    }
                                                />
                                            ))}
                                        </div>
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
