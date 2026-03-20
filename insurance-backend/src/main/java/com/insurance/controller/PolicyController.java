package com.insurance.controller;

import com.insurance.config.JwtUtil;
import com.insurance.entity.Policy;
import com.insurance.entity.User;
import com.insurance.service.PolicyService;
import com.insurance.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

// import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/policies")
@CrossOrigin
public class PolicyController {

    @Autowired
    private PolicyService policyService;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    private User getAuthUser(jakarta.servlet.http.HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        String email = jwtUtil.extractEmail(token);
        return userService.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping("/plans")
    public ResponseEntity<?> getPlans() {
        return ResponseEntity.ok(policyService.getAvailablePlans());
    }

    @PostMapping("/subscribe")
    public ResponseEntity<?> subscribe(@RequestBody Map<String, String> body,
            jakarta.servlet.http.HttpServletRequest req) {
        try {
            User user = getAuthUser(req);
            Policy policy = policyService.subscribe(user, body.get("planType"));
            return ResponseEntity.ok(Map.of(
                    "message", "Subscribed to " + policy.getPlanType() + " plan",
                    "policyId", policy.getId(),
                    "planType", policy.getPlanType(),
                    "subscriptionAmount", policy.getSubscriptionAmount(),
                    "maxPayout", policy.getMaxPayoutAmount(),
                    "status", policy.getStatus(),
                    "endDate", policy.getEndDate().toString()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyPolicy(jakarta.servlet.http.HttpServletRequest req) {
        try {
            User user = getAuthUser(req);
            return policyService.getActivePolicy(user)
                    .map(p -> ResponseEntity.ok(Map.of(
                            "id", p.getId(),
                            "planType", p.getPlanType(),
                            "subscriptionAmount", p.getSubscriptionAmount(),
                            "maxPayoutAmount", p.getMaxPayoutAmount(),
                            "status", p.getStatus(),
                            "startDate", p.getStartDate().toString(),
                            "endDate", p.getEndDate() != null ? p.getEndDate().toString() : "")))
                    .orElse(ResponseEntity.ok(Map.of("message", "No active policy found")));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
