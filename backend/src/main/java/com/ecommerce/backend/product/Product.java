package com.ecommerce.backend.product;

import java.math.BigDecimal;
import java.util.List;

public record Product(
        Long id,
        String name,
        String category,
        String description,
        BigDecimal price,
        String imageUrl,
        Integer rating,
        List<String> highlights
) {
}
