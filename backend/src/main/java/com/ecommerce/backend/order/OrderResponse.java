package com.ecommerce.backend.order;

import java.math.BigDecimal;
import java.time.Instant;

public record OrderResponse(
        Long id,
        String orderNumber,
        BigDecimal total,
        String message,
        Instant createdAt
) {
}
