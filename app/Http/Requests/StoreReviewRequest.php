<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreReviewRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->review)) {
            $this->merge([
                'review' => trim($this->review),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'review' => [
                'required',
                'string',
                'min:10',
                'max:500',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'review.required' => 'Review wajib diisi.',
            'review.string' => 'Review harus berupa teks.',
            'review.min' => 'Review minimal 10 karakter.',
            'review.max' => 'Review maksimal 500 karakter.',
        ];
    }
}