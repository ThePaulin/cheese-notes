import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import {
    Plus,
    MoreVertical,
    Folder,
    FileText,
    Clock,
    Lock,
    Pencil,
    Trash2,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { folders, notes } from '@/routes';
import {
    index as foldersIndex,
    store as foldersStore,
    update as foldersUpdate,
    destroy as foldersDestroy,
    lock as foldersLock,
} from '@/actions/App/Http/Controllers/FolderController';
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
        title: 'Folders',
        href: folders.url(),
    },
];

interface FolderItem {
    id: number;
    name: string;
    description: string;
    note_count: number;
    is_locked: boolean;
    color: string;
    updated_at: string;
}

interface PageProps {
    folders: FolderItem[];
    filters: {
        search?: string;
    };
    [key: string]: unknown;
}

const colorMap: Record<string, string> = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    purple: 'bg-purple-500',
    gray: 'bg-gray-500',
    yellow: 'bg-yellow-500',
    orange: 'bg-orange-500',
    pink: 'bg-pink-500',
};

const availableColors = [
    'blue',
    'green',
    'red',
    'purple',
    'gray',
    'yellow',
    'orange',
    'pink',
];

export default function FoldersIndex() {
    const { props } = usePage<PageProps>();
    const foldersData = props.folders || [];
    const filters = props.filters || {};

    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [editingFolder, setEditingFolder] = useState<FolderItem | null>(null);
    const [newFolder, setNewFolder] = useState({
        name: '',
        description: '',
        color: 'blue',
    });

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(foldersIndex({ query: { search: searchQuery } }));
    };

    const handleCreateFolder = (e: React.FormEvent) => {
        e.preventDefault();
        router.post(foldersStore(), newFolder, {
            onSuccess: () => {
                setIsCreateDialogOpen(false);
                setNewFolder({ name: '', description: '', color: 'blue' });
            },
        });
    };

    const handleEditFolder = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingFolder) return;
        router.patch(
            foldersUpdate({ folder: editingFolder.id }),
            {
                name: editingFolder.name,
                description: editingFolder.description,
                color: editingFolder.color,
            },
            {
                onSuccess: () => setEditingFolder(null),
            },
        );
    };

    const handleDeleteFolder = (folderId: number) => {
        if (
            confirm(
                'Are you sure you want to delete this folder? Notes inside will not be deleted.',
            )
        ) {
            router.delete(foldersDestroy({ folder: folderId }));
        }
    };

    const handleLockFolder = (folderId: number) => {
        router.post(foldersLock({ folder: folderId }));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Folders" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Folders
                        </h1>
                        <p className="text-muted-foreground">
                            Organize your notes into folders.
                        </p>
                    </div>
                    <Dialog
                        open={isCreateDialogOpen}
                        onOpenChange={setIsCreateDialogOpen}
                    >
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                New Folder
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <form onSubmit={handleCreateFolder}>
                                <DialogHeader>
                                    <DialogTitle>Create New Folder</DialogTitle>
                                    <DialogDescription>
                                        Create a folder to organize your notes.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            value={newFolder.name}
                                            onChange={(
                                                e: React.ChangeEvent<HTMLInputElement>,
                                            ) =>
                                                setNewFolder({
                                                    ...newFolder,
                                                    name: e.target.value,
                                                })
                                            }
                                            placeholder="Folder name"
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="description">
                                            Description
                                        </Label>
                                        <Input
                                            id="description"
                                            value={newFolder.description}
                                            onChange={(
                                                e: React.ChangeEvent<HTMLInputElement>,
                                            ) =>
                                                setNewFolder({
                                                    ...newFolder,
                                                    description: e.target.value,
                                                })
                                            }
                                            placeholder="Folder description"
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Color</Label>
                                        <div className="flex gap-2">
                                            {availableColors.map((color) => (
                                                <button
                                                    key={color}
                                                    type="button"
                                                    className={`h-8 w-8 rounded-full ${colorMap[color]} ${newFolder.color === color ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                                                    onClick={() =>
                                                        setNewFolder({
                                                            ...newFolder,
                                                            color,
                                                        })
                                                    }
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button type="submit">Create Folder</Button>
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
                        placeholder="Search folders..."
                        className="max-w-sm"
                        value={searchQuery}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setSearchQuery(e.target.value)
                        }
                    />
                </form>

                {foldersData.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                        <Folder className="mb-4 h-12 w-12 opacity-50" />
                        <p>No folders found. Create your first folder!</p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {foldersData.map((folder) => (
                            <Card
                                key={folder.id}
                                className="group cursor-pointer transition-colors hover:border-primary/50"
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex flex-1 items-center gap-3">
                                            <div
                                                className={`flex h-10 w-10 items-center justify-center rounded-lg ${colorMap[folder.color]} bg-opacity-20`}
                                            >
                                                {folder.is_locked ? (
                                                    <Lock
                                                        className={`h-5 w-5 text-${folder.color}-500`}
                                                    />
                                                ) : (
                                                    <Folder
                                                        className={`h-5 w-5 text-${folder.color}-500`}
                                                    />
                                                )}
                                            </div>
                                            <div className="flex-1 space-y-0.5">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-semibold">
                                                        {folder.name}
                                                    </h3>
                                                    {folder.is_locked && (
                                                        <Lock className="h-3 w-3 text-muted-foreground" />
                                                    )}
                                                </div>
                                                <p className="line-clamp-1 text-sm text-muted-foreground">
                                                    {folder.description}
                                                </p>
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
                                                        setEditingFolder(folder)
                                                    }
                                                >
                                                    <Pencil className="mr-2 h-4 w-4" />
                                                    Rename
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() =>
                                                        handleLockFolder(
                                                            folder.id,
                                                        )
                                                    }
                                                >
                                                    <Lock className="mr-2 h-4 w-4" />
                                                    {folder.is_locked
                                                        ? 'Unlock'
                                                        : 'Lock'}
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    className="text-destructive"
                                                    onClick={() =>
                                                        handleDeleteFolder(
                                                            folder.id,
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                    <div className="mt-3 flex items-center justify-between border-t pt-3">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <FileText className="h-4 w-4" />
                                            {folder.note_count} notes
                                        </div>
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                            <Clock className="h-3 w-3" />
                                            {folder.updated_at}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}

                {editingFolder && (
                    <Dialog
                        open={!!editingFolder}
                        onOpenChange={(open) => !open && setEditingFolder(null)}
                    >
                        <DialogContent>
                            <form onSubmit={handleEditFolder}>
                                <DialogHeader>
                                    <DialogTitle>Edit Folder</DialogTitle>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="edit-name">Name</Label>
                                        <Input
                                            id="edit-name"
                                            value={editingFolder.name}
                                            onChange={(
                                                e: React.ChangeEvent<HTMLInputElement>,
                                            ) =>
                                                setEditingFolder({
                                                    ...editingFolder,
                                                    name: e.target.value,
                                                })
                                            }
                                            required
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="edit-description">
                                            Description
                                        </Label>
                                        <Input
                                            id="edit-description"
                                            value={
                                                editingFolder.description || ''
                                            }
                                            onChange={(
                                                e: React.ChangeEvent<HTMLInputElement>,
                                            ) =>
                                                setEditingFolder({
                                                    ...editingFolder,
                                                    description: e.target.value,
                                                })
                                            }
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label>Color</Label>
                                        <div className="flex gap-2">
                                            {availableColors.map((color) => (
                                                <button
                                                    key={color}
                                                    type="button"
                                                    className={`h-8 w-8 rounded-full ${colorMap[color]} ${editingFolder.color === color ? 'ring-2 ring-primary ring-offset-2' : ''}`}
                                                    onClick={() =>
                                                        setEditingFolder({
                                                            ...editingFolder,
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
