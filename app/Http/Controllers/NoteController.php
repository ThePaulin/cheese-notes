<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NoteController extends Controller
{
    public function index(Request $request): Response
    {
        $notes = $request->user()
            ->notes()
            ->with('folder', 'tags')
            ->when($request->filter === 'pinned', fn ($q) => $q->where('is_pinned', true))
            ->when($request->filter === 'archived', fn ($q) => $q->where('is_archived', true))
            ->when($request->filter === 'all' || ! $request->filter, fn ($q) => $q->where('is_archived', false))
            ->when($request->search, fn ($q) => $q->where('title', 'like', "%{$request->search}%"))
            ->orderBy('is_pinned', 'desc')
            ->orderBy('updated_at', 'desc')
            ->get();

        return Inertia::render('notes/index', [
            'notes' => $notes->map(fn ($note) => [
                'id' => $note->id,
                'title' => $note->title,
                'excerpt' => $note->excerpt(),
                'updated_at' => $note->updated_at->diffForHumans(),
                'is_pinned' => $note->is_pinned,
                'is_locked' => $note->is_locked,
                'is_archived' => $note->is_archived,
                'has_attachments' => $note->has_attachments,
                'folder' => $note->folder?->name,
                'tags' => $note->tags->pluck('name'),
                'tag_ids' => $note->tags->pluck('id'),
            ]),
            'filters' => [
                'search' => $request->search,
                'filter' => $request->filter ?? 'all',
            ],
            'folders' => $request->user()->folders()->select('id', 'name')->get(),
            'allTags' => $request->user()->tags()->select('id', 'name', 'color')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'nullable|string',
            'folder_id' => 'nullable|exists:folders,id',
            'tag_ids' => 'nullable|array',
            'tag_ids.*' => 'exists:tags,id',
            'is_pinned' => 'nullable|boolean',
        ]);

        $tagIds = $validated['tag_ids'] ?? [];
        $isPinned = $validated['is_pinned'] ?? false;
        unset($validated['tag_ids'], $validated['is_pinned']);

        $note = $request->user()->notes()->create($validated + ['is_pinned' => $isPinned]);

        if (! empty($tagIds)) {
            $note->tags()->attach($tagIds);
        }

        return redirect()->route('notes.show', $note);
    }

    public function show(Request $request, Note $note): Response
    {
        $this->authorizeNoteAccess($request, $note);

        $note->load('folder', 'tags');

        return Inertia::render('notes/show', [
            'note' => [
                'id' => $note->id,
                'title' => $note->title,
                'content' => $note->content,
                'updated_at' => $note->updated_at->diffForHumans(),
                'created_at' => $note->created_at->diffForHumans(),
                'is_pinned' => $note->is_pinned,
                'is_locked' => $note->is_locked,
                'has_attachments' => $note->has_attachments,
                'folder' => $note->folder ? ['id' => $note->folder->id, 'name' => $note->folder->name] : null,
                'tags' => $note->tags->map(fn ($tag) => ['id' => $tag->id, 'name' => $tag->name, 'color' => $tag->color]),
            ],
        ]);
    }

    public function update(Request $request, Note $note): RedirectResponse
    {
        $this->authorizeNoteAccess($request, $note);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'nullable|string',
            'folder_id' => 'nullable|exists:folders,id',
            'tag_ids' => 'nullable|array',
            'tag_ids.*' => 'exists:tags,id',
            'is_pinned' => 'nullable|boolean',
        ]);

        $tagIds = $validated['tag_ids'] ?? null;
        $isPinned = $validated['is_pinned'] ?? $note->is_pinned;
        unset($validated['tag_ids'], $validated['is_pinned']);

        $note->update($validated + ['is_pinned' => $isPinned]);

        if ($tagIds !== null) {
            $note->tags()->sync($tagIds);
        }

        return redirect()->route('notes.show', $note);
    }

    public function destroy(Request $request, Note $note): RedirectResponse
    {
        $this->authorizeNoteAccess($request, $note);

        $note->delete();

        return redirect()->route('notes.index');
    }

    public function pin(Request $request, Note $note): RedirectResponse
    {
        $this->authorizeNoteAccess($request, $note);

        $note->update(['is_pinned' => ! $note->is_pinned]);

        return back();
    }

    public function lock(Request $request, Note $note): RedirectResponse
    {
        $this->authorizeNoteAccess($request, $note);

        $note->update(['is_locked' => ! $note->is_locked]);

        return back();
    }

    public function archive(Request $request, Note $note): RedirectResponse
    {
        $this->authorizeNoteAccess($request, $note);

        $note->update(['is_archived' => ! $note->is_archived]);

        return back();
    }

    public function trash(Request $request): Response
    {
        $notes = $request->user()
            ->notes()
            ->with('folder')
            ->onlyTrashed()
            ->orderBy('deleted_at', 'desc')
            ->get();

        return Inertia::render('trash/index', [
            'notes' => $notes->map(fn ($note) => [
                'id' => $note->id,
                'title' => $note->title,
                'excerpt' => $note->excerpt(),
                'deleted_at' => $note->deleted_at->diffForHumans(),
                'folder' => $note->folder?->name,
                'permanently_deleting_in' => now()->diffInDays($note->deleted_at->addDays(30)),
            ]),
        ]);
    }

    public function restore(Request $request, int $noteId): RedirectResponse
    {
        $note = $request->user()->notes()->onlyTrashed()->findOrFail($noteId);
        $note->restore();

        return back();
    }

    public function forceDelete(Request $request, int $noteId): RedirectResponse
    {
        $note = $request->user()->notes()->onlyTrashed()->findOrFail($noteId);
        $note->forceDelete();

        return back();
    }

    public function emptyTrash(Request $request): RedirectResponse
    {
        $request->user()->notes()->onlyTrashed()->forceDelete();

        return back();
    }

    public function pinned(Request $request): Response
    {
        $notes = $request->user()
            ->notes()
            ->with('folder', 'tags')
            ->where('is_pinned', true)
            ->where('is_archived', false)
            ->orderBy('updated_at', 'desc')
            ->get();

        return Inertia::render('pinned/index', [
            'notes' => $notes->map(fn ($note) => [
                'id' => $note->id,
                'title' => $note->title,
                'excerpt' => $note->excerpt(),
                'updated_at' => $note->updated_at->diffForHumans(),
                'is_pinned' => $note->is_pinned,
                'is_locked' => $note->is_locked,
                'has_attachments' => $note->has_attachments,
                'folder' => $note->folder?->name,
                'tags' => $note->tags->pluck('name'),
            ]),
        ]);
    }

    public function search(Request $request): Response
    {
        $query = $request->search ?? '';

        $notes = $request->user()
            ->notes()
            ->with('folder', 'tags')
            ->where('is_archived', false)
            ->where(function ($q) use ($query) {
                $q->where('title', 'like', "%{$query}%")
                    ->orWhere('content', 'like', "%{$query}%")
                    ->orWhereHas('tags', fn ($tagQ) => $tagQ->where('name', 'like', "%{$query}%"));
            })
            ->orderBy('is_pinned', 'desc')
            ->orderBy('updated_at', 'desc')
            ->get();

        return Inertia::render('search/index', [
            'notes' => $notes->map(fn ($note) => [
                'id' => $note->id,
                'title' => $note->title,
                'excerpt' => $note->excerpt(),
                'updated_at' => $note->updated_at->diffForHumans(),
                'is_pinned' => $note->is_pinned,
                'folder' => $note->folder?->name,
                'tags' => $note->tags->pluck('name'),
                'match_type' => $this->getMatchType($note, $query),
            ]),
            'search' => $query,
            'count' => $notes->count(),
        ]);
    }

    private function getMatchType(Note $note, string $query): string
    {
        if ($note->title && stripos($note->title, $query) !== false) {
            return 'title';
        }
        if ($note->tags->contains(fn ($tag) => stripos($tag->name, $query) !== false)) {
            return 'tag';
        }

        return 'content';
    }

    private function authorizeNoteAccess(Request $request, Note $note): void
    {
        if ($note->user_id !== $request->user()->id) {
            abort(403);
        }
    }
}
