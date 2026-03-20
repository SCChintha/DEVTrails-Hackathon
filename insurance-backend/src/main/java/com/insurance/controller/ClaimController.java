package com.insurance.controller;

import com.insurance.config.JwtUtil;
import com.insurance.entity.Claim;
import com.insurance.service.ClaimService;
import com.insurance.service.UserService;
import com.insurance.entity.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/claims")
@CrossOrigin
public class ClaimController {

    @Autowired
    private ClaimService claimService;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    private User getAuthUser(jakarta.servlet.http.HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        String email = jwtUtil.extractEmail(token);
        return userService.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping("/auto-process")
    public ResponseEntity<?> autoClaim(@RequestBody Map<String, Object> body,
            jakarta.servlet.http.HttpServletRequest req) {
        try {
            User user = getAuthUser(req);
            Long triggerEventId = Long.valueOf(body.get("triggerEventId").toString());
            String location = body.getOrDefault("location", user.getLocation()).toString();
            Map<String, Object> result = claimService.processAutoClaim(user, triggerEventId, location);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyClaims(jakarta.servlet.http.HttpServletRequest req) {
        try {
            User user = getAuthUser(req);
            List<Claim> claims = claimService.getUserClaims(user);
            List<Map<String, Object>> result = claims.stream().map(c -> {
                Map<String, Object> m = new java.util.LinkedHashMap<>();
                m.put("id", c.getId());
                m.put("status", c.getStatus().name());
                m.put("payoutAmount", c.getPayoutAmount());
                m.put("transactionId", c.getTransactionId());
                m.put("riskScore", c.getRiskScore());
                m.put("fraudFlag", c.getFraudFlag());
                m.put("weatherCondition", c.getWeatherCondition());
                m.put("claimedAt", c.getClaimedAt().toString());
                m.put("processedAt", c.getProcessedAt() != null ? c.getProcessedAt().toString() : null);
                return m;
            }).collect(Collectors.toList());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
