package com.insurance.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "claims")
@Data
@NoArgsConstructor
public class Claim {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "policy_id")
    private Policy policy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "trigger_event_id")
    private TriggerEvent triggerEvent;

    @Enumerated(EnumType.STRING)
    private ClaimStatus status = ClaimStatus.PENDING;

    private Double payoutAmount;

    private String transactionId;

    private Boolean fraudFlag = false;

    private Double riskScore;

    private String weatherCondition;

    private LocalDateTime claimedAt = LocalDateTime.now();

    private LocalDateTime processedAt;

    public enum ClaimStatus {
        PENDING, APPROVED, PAID, REJECTED, FRAUD_SUSPECTED
    }
}
