
package com.kavin.merqora.controller;

import org.springframework.web.bind.annotation.RestController;

import com.kavin.merqora.repository.OrderRepository;

import java.util.Map;
import java.util.List;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
public class DashboardController {

    private final OrderRepository orderRepository;

    public DashboardController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @GetMapping("/summary")
    public Map<String, Object> getDashboardSummary() {

        Double totalRevenue = orderRepository.calculateTotalRevenue();

        Long totalOrders = orderRepository.count();

        return Map.of(
                "totalRevenue", totalRevenue,
                "totalOrders", totalOrders,
                "defectRate", 0.0
        );
    }

    @GetMapping("/monthly-revenue")
    public List<Map<String, Object>> getMonthlyRevenue() {

        List<Object[]> results = orderRepository.findMonthlyRevenue();

        return results.stream()
                .map(row -> Map.<String, Object>of(
                        "month", row[0],
                        "revenue", row[1]
                ))
                .toList();
    }

    @GetMapping("/monthly-orders")
    public List<Map<String, Object>> getMonthlyOrders() {

        List<Object[]> results = orderRepository.findMonthlyOrders();

        return results.stream()
                .map(row -> Map.<String, Object>of(
                        "month", row[0],
                        "orders", row[1]
                ))
                .toList();
    }
}
