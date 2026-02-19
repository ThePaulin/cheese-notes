<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FolderController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\TagController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::get('notes', [NoteController::class, 'index'])->name('notes.index');
    Route::post('notes', [NoteController::class, 'store'])->name('notes.store');
    Route::get('notes/{note}', [NoteController::class, 'show'])->name('notes.show');
    Route::patch('notes/{note}', [NoteController::class, 'update'])->name('notes.update');
    Route::delete('notes/{note}', [NoteController::class, 'destroy'])->name('notes.destroy');
    Route::post('notes/{note}/pin', [NoteController::class, 'pin'])->name('notes.pin');
    Route::post('notes/{note}/lock', [NoteController::class, 'lock'])->name('notes.lock');
    Route::post('notes/{note}/archive', [NoteController::class, 'archive'])->name('notes.archive');

    Route::get('folders', [FolderController::class, 'index'])->name('folders.index');
    Route::post('folders', [FolderController::class, 'store'])->name('folders.store');
    Route::patch('folders/{folder}', [FolderController::class, 'update'])->name('folders.update');
    Route::delete('folders/{folder}', [FolderController::class, 'destroy'])->name('folders.destroy');
    Route::post('folders/{folder}/lock', [FolderController::class, 'lock'])->name('folders.lock');

    Route::get('tags', [TagController::class, 'index'])->name('tags.index');
    Route::post('tags', [TagController::class, 'store'])->name('tags.store');
    Route::patch('tags/{tag}', [TagController::class, 'update'])->name('tags.update');
    Route::delete('tags/{tag}', [TagController::class, 'destroy'])->name('tags.destroy');

    Route::get('search', [NoteController::class, 'search'])->name('search');

    Route::get('pinned', [NoteController::class, 'pinned'])->name('pinned');

    Route::get('trash', [NoteController::class, 'trash'])->name('trash');
    Route::post('trash/{noteId}/restore', [NoteController::class, 'restore'])->name('trash.restore');
    Route::delete('trash/{noteId}/force-delete', [NoteController::class, 'forceDelete'])->name('trash.forceDelete');
    Route::delete('trash/empty', [NoteController::class, 'emptyTrash'])->name('trash.empty');
});

require __DIR__.'/settings.php';
