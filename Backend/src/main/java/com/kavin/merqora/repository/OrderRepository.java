package com.kavin.merqora.repository;

import com.kavin.merqora.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order,Long>{
    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o")
    Double calculateTotalRevenue();

    @Query(value = """
    SELECT
        TO_CHAR(DATE_TRUNC('month', created_at), 'Mon YYYY') AS month,
        COALESCE(SUM(total_amount), 0) AS revenue
    FROM orders
    GROUP BY DATE_TRUNC('month', created_at)
    ORDER BY DATE_TRUNC('month', created_at)
    """, nativeQuery = true)
    List<Object[]> findMonthlyRevenue();

    @Query(value = """
    SELECT
        TO_CHAR(DATE_TRUNC('month', created_at), 'Mon YYYY') AS month,
        COUNT(*) AS orders
    FROM orders
    GROUP BY DATE_TRUNC('month', created_at)
    ORDER BY DATE_TRUNC('month', created_at)
    """, nativeQuery = true)
    List<Object[]> findMonthlyOrders();
}
