package com.kavin.merqora.service;

import com.kavin.merqora.entity.Order;
import com.kavin.merqora.repository.OrderRepository;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository){
        this.orderRepository = orderRepository;
    }

    public Order createOrder(Order order){
        return orderRepository.save(order);
    }

    public List<Order> getAllOrders(){
        return orderRepository.findAll();
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Order not found with ID: " + id));
    }

    public Order updateOrder(Long id,Order updatedOrder){
        Order exisitingOrder = orderRepository.findById(id).orElse(null);
        if(exisitingOrder == null){
            return null;
        }
        exisitingOrder.setProductName(updatedOrder.getProductName());
        exisitingOrder.setQuantity(updatedOrder.getQuantity());
        exisitingOrder.setTotalAmount(updatedOrder.getTotalAmount());

        return orderRepository.save(exisitingOrder);
    }

    public void deleteOrder(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Order not found with ID: " + id);
        }
        orderRepository.deleteById(id);
    }
}
