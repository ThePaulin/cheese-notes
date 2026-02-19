<?php

namespace App\Http\Controllers;

use App\Models\Tag;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TagController extends Controller
{
    public function index(Request $request): Response
    {
        $tags = $request->user()
            ->tags()
            ->when($request->search, fn ($q) => $q->where('name', 'like', "%{$request->search}%"))
            ->orderBy('name')
            ->get();

        return Inertia::render('tags/index', [
            'tags' => $tags->map(fn ($tag) => [
                'id' => $tag->id,
                'name' => $tag->name,
                'color' => $tag->color,
                'note_count' => $tag->noteCount(),
                'updated_at' => $tag->updated_at->diffForHumans(),
            ]),
            'filters' => [
                'search' => $request->search,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:tags,name,NULL,id,user_id,'.$request->user()->id,
            'color' => 'nullable|string|max:50',
        ]);

        $request->user()->tags()->create($validated);

        return back();
    }

    public function update(Request $request, Tag $tag): RedirectResponse
    {
        $this->authorizeTagAccess($request, $tag);

        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:tags,name,'.$tag->id.',id,user_id,'.$request->user()->id,
            'color' => 'nullable|string|max:50',
        ]);

        $tag->update($validated);

        return back();
    }

    public function destroy(Request $request, Tag $tag): RedirectResponse
    {
        $this->authorizeTagAccess($request, $tag);

        $tag->delete();

        return back();
    }

    private function authorizeTagAccess(Request $request, Tag $tag): void
    {
        if ($tag->user_id !== $request->user()->id) {
            abort(403);
        }
    }
}
