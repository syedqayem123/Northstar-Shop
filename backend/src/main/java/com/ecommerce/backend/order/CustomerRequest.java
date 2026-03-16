package com.ecommerce.backend.order;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CustomerRequest(
        @NotBlank String firstName,
        @NotBlank String lastName,
        @Email @NotBlank String email,
        @NotBlank String address,
        @NotBlank String city,
        @NotBlank String country
) {
}
