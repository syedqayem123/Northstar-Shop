package com.ecommerce.backend.order;

import com.ecommerce.backend.product.Product;
import com.ecommerce.backend.product.ProductService;
import com.ecommerce.backend.user.AuthService;
import com.ecommerce.backend.user.UserEntity;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final Map<Long, Product> productsById;
    private final OrderRepository orderRepository;
    private final AuthService authService;

    public OrderService(ProductService productService, OrderRepository orderRepository, AuthService authService) {
        this.productsById = productService.findAll().stream()
                .collect(Collectors.toUnmodifiableMap(Product::id, Function.identity()));
        this.orderRepository = orderRepository;
        this.authService = authService;
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
        UserEntity user = authService.findById(request.userId());
        String normalizedEmail = request.customer().email().trim().toLowerCase();
        if (!user.getEmail().equalsIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Checkout email must match the logged-in user.");
        }

        List<OrderItem> orderItems = request.items().stream()
                .map(item -> {
                    Product product = getProduct(item.productId());
                    return new OrderItem(
                            product.id(),
                            product.name(),
                            product.price(),
                            item.quantity()
                    );
                })
                .toList();

        BigDecimal total = orderItems.stream()
                .map(item -> item.price().multiply(BigDecimal.valueOf(item.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        String orderNumber = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Instant createdAt = Instant.now();

        OrderEntity order = new OrderEntity();
        order.setOrderNumber(orderNumber);
        order.setCustomerFirstName(request.customer().firstName());
        order.setCustomerLastName(request.customer().lastName());
        order.setCustomerEmail(request.customer().email());
        order.setAddress(request.customer().address());
        order.setCity(request.customer().city());
        order.setCountry(request.customer().country());
        order.setTotal(total);
        order.setCreatedAt(createdAt);
        order.setUser(user);
        orderItems.forEach(order::addItem);

        OrderEntity savedOrder = orderRepository.save(order);

        String message = "Thanks " + request.customer().firstName() + ", your order is confirmed.";
        return new OrderResponse(savedOrder.getId(), orderNumber, total, message, createdAt);
    }

    @Transactional(readOnly = true)
    public List<OrderSummaryResponse> findAll() {
        return orderRepository.findAll().stream()
                .map(this::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderSummaryResponse> findByUserId(Long userId) {
        authService.findById(userId);
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toSummary)
                .toList();
    }

    private Product getProduct(Long productId) {
        Product product = productsById.get(productId);
        if (product == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unknown product id: " + productId
            );
        }
        return product;
    }

    private OrderSummaryResponse toSummary(OrderEntity order) {
        return new OrderSummaryResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getCustomerFirstName(),
                order.getCustomerLastName(),
                order.getCustomerEmail(),
                order.getAddress(),
                order.getCity(),
                order.getCountry(),
                order.getTotal(),
                order.getCreatedAt(),
                order.getItems().stream()
                        .map(item -> new OrderItemResponse(
                                item.getProductId(),
                                item.getProductName(),
                                item.getPrice(),
                                item.getQuantity()
                        ))
                        .toList()
        );
    }
}
