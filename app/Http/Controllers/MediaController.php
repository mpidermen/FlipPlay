<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\User;
use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    // Menampilkan semua media dan pencarian
    public function index(Request $request)
    {
        $media = Media::query()
            ->when($request->filled('search'), function ($query) use ($request) {
                $query->where(
                    'title',
                    'like',
                    '%' . $request->search . '%'
                );
            })
            ->latest()
            ->get();

        return MediaResource::collection($media);
    }

    // Menampilkan detail media
    public function show(Media $media)
    {
        $media->load('users');

        return new MediaResource($media);
    }

    // Menambahkan media dan thumbnail
    public function store(StoreMediaRequest $request)
    {
        $data = $request->validated();

        if ($request->hasFile('thumbnail')) {
            $data['thumbnail'] = $request->file('thumbnail')
                ->store('thumbnails', 'public');
        }

        $media = Media::create($data);

        return (new MediaResource($media))
            ->response()
            ->setStatusCode(201);
    }

    // Mengubah media dan thumbnail
    public function update(UpdateMediaRequest $request, Media $media)
    {
        $data = $request->validated();

        if ($request->hasFile('thumbnail')) {
            if ($media->thumbnail) {
                Storage::disk('public')->delete($media->thumbnail);
            }

            $data['thumbnail'] = $request->file('thumbnail')
                ->store('thumbnails', 'public');
        }

        $media->update($data);

        return new MediaResource($media->fresh());
    }

    // Menghapus media
    public function destroy(Media $media)
    {
        if ($media->thumbnail) {
            Storage::disk('public')->delete($media->thumbnail);
        }

        $media->delete();

        return response()->json([
            'message' => 'Media berhasil dihapus'
        ]);
    }

    // Memastikan pengguna hanya mengakses koleksinya sendiri
    private function authorizeCollectionOwner(Request $request, User $user)
    {
        if ($request->user()->id !== $user->id) {
            abort(403, 'Anda tidak memiliki akses ke koleksi pengguna ini.');
        }
    }

    // Menambahkan media ke koleksi
    public function addToCollection(Request $request, User $user, Media $media)
    {
        $this->authorizeCollectionOwner($request, $user);

        if ($user->media()->where('media.id', $media->id)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada di koleksi pengguna'
            ], 409);
        }

        $user->media()->attach($media->id);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi'
        ], 201);
    }

    // Melihat koleksi pengguna
    public function userCollection(Request $request, User $user)
    {
        $this->authorizeCollectionOwner($request, $user);

        $media = $user->media()->get();

        return MediaResource::collection($media);
    }

    // Menghapus media dari koleksi
    public function removeFromCollection(Request $request, User $user, Media $media)
    {
        $this->authorizeCollectionOwner($request, $user);

        $user->media()->detach($media->id);

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi'
        ]);
    }
}
