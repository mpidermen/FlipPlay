<?php

namespace App\Http\Controllers;

use App\Models\Media;
use App\Models\Review;
use App\Http\Requests\StoreReviewRequest;
use App\Http\Resources\ReviewResource;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    // READ: Melihat semua review suatu media
    public function index(Media $media)
    {
        $reviews = $media->reviews()
            ->with('user:id,name')
            ->latest()
            ->get();

        return ReviewResource::collection($reviews);
    }

    // CREATE: Membuat review
    public function store(
        StoreReviewRequest $request,
        Media $media
    ) {
        $user = $request->user();

        // Cek apakah pengguna sudah pernah review media ini
        $existingReview = Review::where('user_id', $user->id)
            ->where('media_id', $media->id)
            ->exists();

        if ($existingReview) {
            return response()->json([
                'message' => 'Anda sudah memberikan review untuk media ini.'
            ], 409);
        }

        $review = Review::create([
            'user_id' => $user->id,
            'media_id' => $media->id,
            'review' => $request->validated()['review'],
        ]);

        $review->load('user:id,name');

        return (new ReviewResource($review))
            ->response()
            ->setStatusCode(201);
    }

    // UPDATE: Mengubah review milik sendiri
    public function update(
        StoreReviewRequest $request,
        Review $review
    ) {
        if ($request->user()->id !== $review->user_id) {
            abort(403, 'Anda hanya dapat mengubah review milik sendiri.');
        }

        $review->update([
            'review' => $request->validated()['review'],
        ]);

        $review->load('user:id,name');

        return new ReviewResource($review);
    }

    // DELETE: Menghapus review milik sendiri
    public function destroy(
        Request $request,
        Review $review
    ) {
        if ($request->user()->id !== $review->user_id) {
            abort(403, 'Anda hanya dapat menghapus review milik sendiri.');
        }

        $review->delete();

        return response()->json([
            'message' => 'Review berhasil dihapus.'
        ]);
    }
}