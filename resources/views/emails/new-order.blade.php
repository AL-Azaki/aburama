<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>New Customer Request</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px; }
        .header { background-color: #f59e0b; color: white; padding: 15px; border-radius: 8px 8px 0 0; text-align: center; }
        .content { padding: 20px; }
        .label { font-weight: bold; color: #555; }
        .value { margin-bottom: 15px; }
        .footer { text-align: center; font-size: 0.8em; color: #888; margin-top: 20px; border-top: 1px solid #eee; padding-top: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>New Customer Request</h2>
        </div>
        <div class="content">
            <p>You have received a new customer request through the website.</p>
            
            <p><span class="label">Request ID:</span> #{{ $order->id }}</p>
            
            <p><span class="label">Requested Service:</span> <br>
               <span class="value">{{ $order->service ? $order->service->title : 'N/A' }}</span></p>
               
            <p><span class="label">Customer Name:</span> <br>
               <span class="value">{{ $order->customer_name }}</span></p>
               
            <p><span class="label">Phone Number:</span> <br>
               <span class="value">{{ $order->phone }}</span></p>
               
            @if($order->location)
            <p><span class="label">Neighborhood / Location:</span> <br>
               <span class="value">{{ $order->location }}</span></p>
            @endif
            
            @if($order->description)
            <p><span class="label">Customer Message & Details:</span> <br>
               <span class="value">{{ $order->description }}</span></p>
            @endif
            
            <p><span class="label">Request Date:</span> <br>
               <span class="value">{{ $order->created_at->format('Y-m-d H:i:s') }}</span></p>
        </div>
        <div class="footer">
            This is an automated message from Abu Rama Electric.
        </div>
    </div>
</body>
</html>
