<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:255'],
            'description' => ['required', 'string', 'max:3000'],
            'text' => ['nullable', 'string', 'max:3000'],
            'starting_price' => ['nullable', 'numeric', 'min:0'],
            'status' => ['nullable', 'string', 'in:active,inactive'],
            'images' => ['nullable', 'array'],
            'images.*' => ['image', 'mimes:jpeg,png,jpg,webp', 'max:4096'],
            'image_metadata' => ['nullable', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'description.max' => 'تفاصيل الطلب يجب ألا تتجاوز 3000 حرف',
            'text.max' => 'تفاصيل الطلب يجب ألا تتجاوز 3000 حرف',
            'images.*.image' => 'يجب أن يكون الملف صورة',
            'images.*.max' => 'حجم الصورة يجب ألا يتجاوز 4 ميجابايت',
        ];
    }
}
