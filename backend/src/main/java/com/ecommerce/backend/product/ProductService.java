package com.ecommerce.backend.product;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProductService {

    private final List<Product> products = List.of(
            new Product(
                    1L,
                    "Trailblazer Running Shoes",
                    "Footwear",
                    "Responsive everyday runners built for city miles and weekend long runs.",
                    new BigDecimal("119.99"),
                    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
                    5,
                    List.of("Breathable mesh upper", "Shock-absorbing foam", "All-day comfort")
            ),
            new Product(
                    2L,
                    "Luma Smart Watch",
                    "Wearables",
                    "A minimalist fitness watch with seven-day battery life and wellness tracking.",
                    new BigDecimal("199.00"),
                    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
                    4,
                    List.of("Heart-rate tracking", "Sleep insights", "Water resistant")
            ),
            new Product(
                    3L,
                    "Terra Everyday Backpack",
                    "Accessories",
                    "A weather-ready commuter backpack with room for a 16-inch laptop.",
                    new BigDecimal("89.50"),
                    "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80",
                    5,
                    List.of("16-inch laptop sleeve", "Water-resistant shell", "Ergonomic straps")
            ),
            new Product(
                    4L,
                    "Aurora Wireless Headphones",
                    "Audio",
                    "Noise-cancelling headphones tuned for deep focus and immersive listening.",
                    new BigDecimal("149.99"),
                    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
                    4,
                    List.of("Active noise cancellation", "Fast USB-C charging", "40-hour battery")
            )
    );

    public List<Product> findAll() {
        return products;
    }
}
