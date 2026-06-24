package com.fraudguard.dto;

import com.fraudguard.model.Alert;
import com.fraudguard.model.Transaction;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class FraudGuardDto {

    // ─── Dashboard Stats ────────────────────────────────────────────────────────

    @Builder
    @Data
    public static class DashboardStats {
        private long totalTransactions;
        private double totalTransactionsDelta;
        private double fraudRate;          // correspond à Angular
        private double fraudRateDelta;
        private double modelAccuracy;
    }
    // ─── Transaction ─────────────────────────────────────────────────────────────

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TransactionDto {
        private Long id;
        private BigDecimal amount;

        private String status;

        private String createdAt;
        private String accountIdentifier;
        private String review_status;
        private String dataUsage;
        private Integer mlPrediction;
        private Double fraud_score; // ✅ AJOUT
    }

}
