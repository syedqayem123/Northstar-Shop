package com.ecommerce.backend.order;

import com.ecommerce.backend.product.Product;
import com.ecommerce.backend.product.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final Map<Long, Product> productsById;
    private final OrderRepository orderRepository;

    public OrderService(ProductService productService, OrderRepository orderRepository) {
        this.productsById = productService.findAll().stream()
                .collect(Collectors.toUnmodifiableMap(Product::id, Function.identity()));
        this.orderRepository = orderRepository;
    }

    @Transactional
    public OrderResponse createOrder(OrderRequest request) {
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
        orderItems.forEach(order::addItem);

        OrderEntity savedOrder = orderRepository.save(order);

        String message = "Thanks " + request.customer().firstName() + ", your order is confirmed.";
        return new OrderResponse(savedOrder.getId(), orderNumber, total, message, createdAt);
    }

    @Transactional(readOnly = true)
    public List<OrderSummaryResponse> findAll() {
        return orderRepository.findAll().stream()
                .sorted(Comparator.comparing(OrderEntity::getCreatedAt).reversed())
                .map(order -> new OrderSummaryResponse(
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
                ))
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
}
