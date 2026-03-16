package com.ecommerce.backend.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderSummaryResponse(
        Long id,
        String orderNumber,
        String customerFirstName,
        String customerLastName,
        String customerEmail,
        String address,
        String city,
        String country,
        BigDecimal total,
        Instant createdAt,
        List<OrderItemResponse> items
) {
}
