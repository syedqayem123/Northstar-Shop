package com.ecommerce.backend.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record OrderRequest(
        @NotNull Long userId,
        @Valid @NotNull CustomerRequest customer,
        @Valid @NotEmpty List<OrderItemRequest> items
) {
}
