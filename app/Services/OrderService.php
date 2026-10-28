<?php

namespace App\Services;

use App\Models\Order;
use App\Enums\OrderStatus;
use Illuminate\Pagination\LengthAwarePaginator;

class OrderService
{
    /**
     * Retrieve paginated orders with their associated service.
     */
    public function getOrders(int $perPage = 15, bool $all = false)
    {
        $query = Order::with('service')->orderBy('created_at', 'desc');
        
        if ($all) {
            return $query->get();
        }

        return $query->paginate($perPage);
    }

    /**
     * Create a new order with default NEW status.
     */
    public function createOrder(array $data): Order
    {
        // Business Rule: A newly created order is always 'NEW'
        $data['status'] = OrderStatus::NEW->value;
        $data['location'] = $data['location'] ?? 'غير محدد';
        
        $order = Order::create($data);

        try {
            $order->load('service');
            $recipient = config('mail.to.address', 'aburama946@gmail.com');
            \Illuminate\Support\Facades\Mail::to($recipient)->send(new \App\Mail\NewOrderNotification($order));
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Failed to send new order notification email: ' . $e->getMessage(), [
                'order_id' => $order->id,
                'exception' => $e
            ]);
        }
        
        return $order;
    }

    /**
     * Update an order's status.
     */
    public function updateStatus(Order $order, string $status): Order
    {
        $order->status = $status;
        $order->save();
        
        return $order;
    }
}
