<?php
require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

config(['logging.channels.single.level' => 'debug']);

$service = \App\Models\Service::first();
if (!$service) {
    echo "No service found.\n";
    exit;
}
$orderData = [
    'customer_name' => 'Test User',
    'phone' => '0501234567',
    'service_id' => $service->id,
    'description' => 'Test description'
];
$orderService = app(\App\Services\OrderService::class);
$order = $orderService->createOrder($orderData);
echo "Order created: " . $order->id . "\n";
