package com.insurance.service;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Service
public class MockPaymentService {

    public Map<String, Object> processPayout(Long userId, Double amount, String claimId) {
        String transactionId = "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        boolean success = Math.random() > 0.05;

        return Map.of(
                "status", success ? "SUCCESS" : "FAILED",
                "transactionId", transactionId,
                "amount", amount,
                "userId", userId,
                "claimId", claimId,
                "paymentMethod", "UPI_DIRECT",
                "message", success
                        ? "₹" + amount + " credited to your registered UPI account"
                        : "Payment gateway timeout. Will retry in 24 hours.");
    }
}
