<?php

namespace App\Http\Controllers;

use App\Models\Folder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FolderController extends Controller
{
    public function index(Request $request): Response
    {
        $folders = $request->user()
            ->folders()
            ->when($request->search, fn ($q) => $q->where('name', 'like', "%{$request->search}%"))
            ->orderBy('name')
            ->get();

        return Inertia::render('folders/index', [
            'folders' => $folders->map(fn ($folder) => [
                'id' => $folder->id,
                'name' => $folder->name,
                'description' => $folder->description,
                'note_count' => $folder->noteCount(),
                'is_locked' => $folder->is_locked,
                'color' => $folder->color,
                'updated_at' => $folder->updated_at->diffForHumans(),
            ]),
            'filters' => [
                'search' => $request->search,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'color' => 'nullable|string|max:50',
        ]);

        $request->user()->folders()->create($validated);

        return back();
    }

    public function update(Request $request, Folder $folder): RedirectResponse
    {
        $this->authorizeFolderAccess($request, $folder);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'color' => 'nullable|string|max:50',
        ]);

        $folder->update($validated);

        return back();
    }

    public function destroy(Request $request, Folder $folder): RedirectResponse
    {
        $this->authorizeFolderAccess($request, $folder);

        $folder->delete();

        return back();
    }

    public function lock(Request $request, Folder $folder): RedirectResponse
    {
        $this->authorizeFolderAccess($request, $folder);

        $folder->update(['is_locked' => ! $folder->is_locked]);

        return back();
    }

    private function authorizeFolderAccess(Request $request, Folder $folder): void
    {
        if ($folder->user_id !== $request->user()->id) {
            abort(403);
        }
    }
}
