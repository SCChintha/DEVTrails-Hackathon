package com.insurance.service;

import com.insurance.entity.Policy;
import com.insurance.entity.User;
import com.insurance.repository.PolicyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class PolicyService {

    @Autowired
    private PolicyRepository policyRepository;

    private static final Map<Policy.PlanType, double[]> PLAN_CONFIG = Map.of(
            Policy.PlanType.BASIC, new double[] { 99.0, 500.0 },
            Policy.PlanType.STANDARD, new double[] { 199.0, 1500.0 },
            Policy.PlanType.PREMIUM, new double[] { 399.0, 5000.0 });

    public Policy subscribe(User user, String planTypeName) {
        Optional<Policy> existing = policyRepository.findByUserAndStatus(user, Policy.PolicyStatus.ACTIVE);
        if (existing.isPresent()) {
            throw new RuntimeException("User already has an active policy.");
        }

        Policy.PlanType planType = Policy.PlanType.valueOf(planTypeName.toUpperCase());
        double[] config = PLAN_CONFIG.get(planType);

        Policy policy = new Policy();
        policy.setUser(user);
        policy.setPlanType(planType);
        policy.setSubscriptionAmount(config[0]);
        policy.setMaxPayoutAmount(config[1]);
        policy.setStatus(Policy.PolicyStatus.ACTIVE);
        policy.setStartDate(LocalDateTime.now());
        policy.setEndDate(LocalDateTime.now().plusDays(30));

        return policyRepository.save(policy);
    }

    public Optional<Policy> getActivePolicy(User user) {
        return policyRepository.findByUserAndStatus(user, Policy.PolicyStatus.ACTIVE);
    }

    public List<Policy> getAllPolicies(User user) {
        return policyRepository.findByUser(user);
    }

    public List<Map<String, Object>> getAvailablePlans() {
        return List.of(
                Map.of("planType", "BASIC", "subscriptionAmount", 99, "maxPayout", 500, "description",
                        "Coverage for moderate rain events"),
                Map.of("planType", "STANDARD", "subscriptionAmount", 199, "maxPayout", 1500, "description",
                        "Coverage for heavy rain + poor AQI"),
                Map.of("planType", "PREMIUM", "subscriptionAmount", 399, "maxPayout", 5000, "description",
                        "Full coverage: extreme weather + alerts"));
    }
}
