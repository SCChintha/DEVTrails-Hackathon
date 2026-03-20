package com.insurance.service;

import com.insurance.entity.*;
import com.insurance.repository.ClaimRepository;
import com.insurance.repository.PolicyRepository;
import com.insurance.repository.TriggerEventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ClaimService {

    @Autowired
    private ClaimRepository claimRepository;

    @Autowired
    private PolicyRepository policyRepository;

    @Autowired
    private TriggerEventRepository triggerEventRepository;

    @Autowired
    private MockPaymentService mockPaymentService;

    @Autowired
    private RiskScoringService riskScoringService;

    @Autowired
    private FraudDetectionService fraudDetectionService;

    public Map<String, Object> processAutoClaim(User user, Long triggerEventId, String location) {
        Optional<Policy> activePolicy = policyRepository.findByUserAndStatus(user, Policy.PolicyStatus.ACTIVE);
        if (activePolicy.isEmpty()) {
            throw new RuntimeException("No active policy found for user.");
        }

        Policy policy = activePolicy.get();
        TriggerEvent triggerEvent = triggerEventRepository.findById(triggerEventId)
                .orElseThrow(() -> new RuntimeException("Trigger event not found."));

        Map<String, Object> fraudResult = fraudDetectionService.detectFraud(user, location);
        Map<String, Object> riskResult = riskScoringService.computeRiskScore(user,
                triggerEvent.getRainfall(), triggerEvent.getAqi());

        boolean fraudFlagged = (boolean) fraudResult.get("fraudFlagged");

        double payoutAmount = calculatePayout(policy, triggerEvent.getSeverity(), (double) riskResult.get("score"));

        Claim claim = new Claim();
        claim.setUser(user);
        claim.setPolicy(policy);
        claim.setTriggerEvent(triggerEvent);
        claim.setPayoutAmount(payoutAmount);
        claim.setFraudFlag(fraudFlagged);
        claim.setRiskScore((double) riskResult.get("score"));
        claim.setWeatherCondition(triggerEvent.getWeatherCondition());

        if (fraudFlagged) {
            claim.setStatus(Claim.ClaimStatus.FRAUD_SUSPECTED);
            claim.setProcessedAt(LocalDateTime.now());
            Claim saved = claimRepository.save(claim);
            return Map.of(
                    "claimId", saved.getId(),
                    "status", "FRAUD_SUSPECTED",
                    "message", "Claim flagged for review: " + fraudResult.get("reason"),
                    "riskScore", riskResult.get("score"));
        }

        Map<String, Object> payment = mockPaymentService.processPayout(
                user.getId(), payoutAmount, String.valueOf(claim.getId() == null ? "NEW" : claim.getId()));

        claim.setStatus("SUCCESS".equals(payment.get("status")) ? Claim.ClaimStatus.PAID : Claim.ClaimStatus.APPROVED);
        claim.setTransactionId((String) payment.get("transactionId"));
        claim.setProcessedAt(LocalDateTime.now());

        Claim saved = claimRepository.save(claim);

        return Map.of(
                "claimId", saved.getId(),
                "status", saved.getStatus().name(),
                "payoutAmount", payoutAmount,
                "transactionId", payment.get("transactionId"),
                "riskScore", riskResult.get("score"),
                "riskLevel", riskResult.get("riskLevel"),
                "message", payment.get("message"));
    }

    private double calculatePayout(Policy policy, TriggerEvent.Severity severity, double riskScore) {
        double base = policy.getMaxPayoutAmount();
        double multiplier = switch (severity) {
            case LOW -> 0.0;
            case MODERATE -> 0.3;
            case HIGH -> 0.6;
            case EXTREME -> 1.0;
        };
        double riskAdjustment = 1.0 + (riskScore * 0.2);
        return Math.min(Math.round(base * multiplier * riskAdjustment * 100.0) / 100.0, base);
    }

    public List<Claim> getUserClaims(User user) {
        return claimRepository.findByUserOrderByClaimedAtDesc(user);
    }
}
