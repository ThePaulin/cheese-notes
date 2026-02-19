import { Head, Link } from '@inertiajs/react';
import {
    FileText,
    Folder,
    Star,
    Tag,
    Clock,
    Plus,
    ArrowRight,
    Search as SearchIcon,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard, notes, folders, tags, pinned, search } from '@/routes';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
    },
];

interface Note {
    id: number;
    title: string;
    excerpt: string;
    updated_at: string;
    is_pinned: boolean;
    folder?: string;
    tags: string[];
}

interface Stats {
    total_notes: number;
    total_folders: number;
    total_tags: number;
    pinned_count: number;
}

interface PageProps {
    stats: Stats;
    recentNotes: Note[];
    pinnedNotes: { id: number; title: string; updated_at: string }[];
}

export default function Dashboard({
    stats,
    recentNotes,
    pinnedNotes,
}: PageProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Dashboard
                        </h1>
                        <p className="text-muted-foreground">
                            Welcome back! Here's an overview of your notes.
                        </p>
                    </div>
                    <Button asChild>
                        <Link href={notes.url()}>
                            <Plus className="mr-2 h-4 w-4" />
                            New Note
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total Notes
                            </CardTitle>
                            <FileText className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.total_notes}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {stats.total_notes > 0
                                    ? `${stats.total_notes} notes`
                                    : 'No notes yet'}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Folders
                            </CardTitle>
                            <Folder className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.total_folders}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {stats.total_folders > 0
                                    ? `${stats.total_folders} folders`
                                    : 'No folders yet'}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Tags
                            </CardTitle>
                            <Tag className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.total_tags}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {stats.total_tags > 0
                                    ? `${stats.total_tags} tags`
                                    : 'No tags yet'}
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Pinned
                            </CardTitle>
                            <Star className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.pinned_count}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                {stats.pinned_count > 0
                                    ? 'Favorite notes'
                                    : 'No pinned notes'}
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <Card className="col-span-4">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Recent Notes</CardTitle>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={notes.url()}>
                                        View all
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>
                            <CardDescription>
                                Your most recently updated notes
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {recentNotes.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                                    <FileText className="mb-4 h-12 w-12 opacity-50" />
                                    <p>No notes yet. Create your first note!</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {recentNotes.map((note) => (
                                        <div
                                            key={note.id}
                                            className="flex cursor-pointer items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
                                        >
                                            <div className="space-y-1">
                                                <p className="flex items-center gap-2 text-sm leading-none font-medium">
                                                    {note.title}
                                                    {note.is_pinned && (
                                                        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                                                    )}
                                                </p>
                                                <p className="line-clamp-1 text-sm text-muted-foreground">
                                                    {note.excerpt}
                                                </p>
                                                <div className="flex items-center gap-2 pt-1">
                                                    {note.folder && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="text-xs"
                                                        >
                                                            {note.folder}
                                                        </Badge>
                                                    )}
                                                    {note.tags.map((tag) => (
                                                        <Badge
                                                            key={tag}
                                                            variant="outline"
                                                            className="text-xs"
                                                        >
                                                            {tag}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="flex items-center text-xs text-muted-foreground">
                                                <Clock className="mr-1 h-3 w-3" />
                                                {note.updated_at}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                    <Card className="col-span-3">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle>Pinned Notes</CardTitle>
                                <Button variant="ghost" size="sm" asChild>
                                    <Link href={pinned.url()}>
                                        View all
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>
                            <CardDescription>
                                Your most important notes
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {pinnedNotes.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                                    <Star className="mb-4 h-12 w-12 opacity-50" />
                                    <p>No pinned notes</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {pinnedNotes.map((note) => (
                                        <div
                                            key={note.id}
                                            className="flex cursor-pointer items-center gap-3 rounded-lg border p-2 transition-colors hover:bg-muted/50"
                                        >
                                            <Star className="h-4 w-4 flex-shrink-0 fill-yellow-500 text-yellow-500" />
                                            <div className="space-y-0.5">
                                                <p className="text-sm font-medium">
                                                    {note.title}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {note.updated_at}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">
                                Quick Actions
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                asChild
                            >
                                <Link href={notes.url()}>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create New Note
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                asChild
                            >
                                <Link href={folders.url()}>
                                    <Folder className="mr-2 h-4 w-4" />
                                    Manage Folders
                                </Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                asChild
                            >
                                <Link href={search.url()}>
                                    <SearchIcon className="mr-2 h-4 w-4" />
                                    Search Notes
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                    <Card className="col-span-2">
                        <CardHeader>
                            <CardTitle className="text-lg">
                                Quick Tips
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="list-inside list-disc space-y-2 text-sm text-muted-foreground">
                                <li>Click the + button to create a new note</li>
                                <li>
                                    Organize notes into folders for better
                                    management
                                </li>
                                <li>
                                    Use tags to categorize and find notes
                                    quickly
                                </li>
                                <li>
                                    Pin your most important notes for quick
                                    access
                                </li>
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
