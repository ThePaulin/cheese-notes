<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $stats = [
            'total_notes' => $user->notes()->count(),
            'total_folders' => $user->folders()->count(),
            'total_tags' => $user->tags()->count(),
            'pinned_count' => $user->notes()->where('is_pinned', true)->count(),
        ];

        $recentNotes = $user->notes()
            ->with('folder', 'tags')
            ->where('is_archived', false)
            ->orderBy('updated_at', 'desc')
            ->limit(4)
            ->get()
            ->map(fn ($note) => [
                'id' => $note->id,
                'title' => $note->title,
                'excerpt' => $note->excerpt(),
                'updated_at' => $note->updated_at->diffForHumans(),
                'is_pinned' => $note->is_pinned,
                'folder' => $note->folder?->name,
                'tags' => $note->tags->pluck('name'),
            ]);

        $pinnedNotes = $user->notes()
            ->with('folder')
            ->where('is_pinned', true)
            ->where('is_archived', false)
            ->orderBy('updated_at', 'desc')
            ->limit(5)
            ->get()
            ->map(fn ($note) => [
                'id' => $note->id,
                'title' => $note->title,
                'updated_at' => $note->updated_at->diffForHumans(),
            ]);

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentNotes' => $recentNotes,
            'pinnedNotes' => $pinnedNotes,
        ]);
    }
}
