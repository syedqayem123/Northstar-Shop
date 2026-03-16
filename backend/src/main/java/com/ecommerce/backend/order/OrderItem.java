package com.ecommerce.backend.order;

import java.math.BigDecimal;

public record OrderItem(
        Long productId,
        String productName,
        BigDecimal price,
        Integer quantity
) {
}
