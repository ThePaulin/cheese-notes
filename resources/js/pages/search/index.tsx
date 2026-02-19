import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import {
    Search as SearchIcon,
    Filter,
    Folder,
    Tag,
    Star,
    Clock,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { search } from '@/routes';
import { search as searchNotes } from '@/actions/App/Http/Controllers/NoteController';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Search',
        href: search.url(),
    },
];

interface SearchResult {
    id: number;
    title: string;
    excerpt: string;
    folder?: string;
    tags: string[];
    is_pinned: boolean;
    updated_at: string;
    match_type: 'title' | 'content' | 'tag';
}

interface PageProps {
    notes: SearchResult[];
    search: string;
    count: number;
    [key: string]: unknown;
}

export default function SearchIndex() {
    const { props } = usePage<PageProps>();
    const notesData = props.notes || [];
    const searchQuery = props.search || '';
    const count = props.count || 0;

    const [query, setQuery] = useState(searchQuery);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get(searchNotes({ query: { search: query } }));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Search" />
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Search
                        </h1>
                        <p className="text-muted-foreground">
                            Find notes by title, content, or tags.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleSearch}
                    className="flex items-center gap-4"
                >
                    <div className="relative max-w-2xl flex-1">
                        <SearchIcon className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search notes, tags, folders..."
                            className="h-12 pl-10 text-lg"
                            value={query}
                            onChange={(
                                e: React.ChangeEvent<HTMLInputElement>,
                            ) => setQuery(e.target.value)}
                        />
                    </div>
                    <Button type="submit" variant="outline" size="icon">
                        <Filter className="h-4 w-4" />
                    </Button>
                </form>

                {searchQuery && (
                    <div className="flex items-center gap-2">
                        <Badge variant="secondary">{count} results</Badge>
                        <Badge variant="outline">in "{searchQuery}"</Badge>
                    </div>
                )}

                {count === 0 && searchQuery ? (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                        <SearchIcon className="mb-4 h-12 w-12 opacity-50" />
                        <p>No results found for "{searchQuery}"</p>
                    </div>
                ) : count > 0 ? (
                    <div className="space-y-4">
                        {notesData.map((result) => (
                            <Card
                                key={result.id}
                                className="cursor-pointer transition-colors hover:border-primary/50"
                            >
                                <CardContent className="p-4">
                                    <div className="flex items-start gap-4">
                                        <div className="flex-1 space-y-2">
                                            <div className="flex items-center gap-2">
                                                {result.is_pinned && (
                                                    <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                                                )}
                                                <h3 className="text-lg font-semibold">
                                                    {result.title}
                                                </h3>
                                                {result.match_type ===
                                                    'title' && (
                                                    <Badge
                                                        variant="default"
                                                        className="text-xs"
                                                    >
                                                        Title Match
                                                    </Badge>
                                                )}
                                                {result.match_type ===
                                                    'tag' && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="text-xs"
                                                    >
                                                        Tag Match
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="line-clamp-2 text-muted-foreground">
                                                {result.excerpt}
                                            </p>
                                            <div className="flex items-center gap-2 pt-1">
                                                {result.folder && (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-xs"
                                                    >
                                                        <Folder className="mr-1 h-3 w-3" />
                                                        {result.folder}
                                                    </Badge>
                                                )}
                                                {result.tags.map((tag) => (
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
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                            <Clock className="h-3 w-3" />
                                            {result.updated_at}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                        <SearchIcon className="mb-4 h-12 w-12 opacity-50" />
                        <p>Enter a search term to find notes</p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
