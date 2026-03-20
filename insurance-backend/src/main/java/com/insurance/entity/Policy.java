package com.insurance.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "policies")
@Data
@NoArgsConstructor
public class Policy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    private PlanType planType;

    private Double subscriptionAmount;

    private Double maxPayoutAmount;

    @Enumerated(EnumType.STRING)
    private PolicyStatus status = PolicyStatus.ACTIVE;

    private LocalDateTime startDate = LocalDateTime.now();

    private LocalDateTime endDate;

    public enum PlanType {
        BASIC, STANDARD, PREMIUM
    }

    public enum PolicyStatus {
        ACTIVE, EXPIRED, CANCELLED
    }
}
