package com.insurance.service;

import com.insurance.entity.User;
import com.insurance.repository.ClaimRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;

@Service
public class RiskScoringService {

    @Autowired
    private ClaimRepository claimRepository;

    private static final Map<String, Double> CITY_RISK = Map.of(
            "Mumbai", 0.8,
            "Chennai", 0.75,
            "Kolkata", 0.7,
            "Bangalore", 0.4,
            "Delhi", 0.6,
            "Hyderabad", 0.5,
            "Pune", 0.55);

    public Map<String, Object> computeRiskScore(User user, Double rainfall, Integer aqi) {
        double locationRisk = CITY_RISK.getOrDefault(user.getLocation(), 0.5);

        double weatherRisk = 0.0;
        if (rainfall != null)
            weatherRisk += Math.min(rainfall / 150.0, 1.0) * 0.4;
        if (aqi != null)
            weatherRisk += Math.min(aqi / 400.0, 1.0) * 0.3;

        long recentClaims = claimRepository.countByUserAndClaimedAtAfter(user, LocalDateTime.now().minusDays(30));
        double claimRisk = Math.min(recentClaims * 0.1, 0.3);

        double totalRisk = Math.min((locationRisk * 0.4) + (weatherRisk * 0.45) + (claimRisk * 0.15), 1.0);
        double score = Math.round(totalRisk * 100.0) / 100.0;

        String riskLevel;
        if (score < 0.3)
            riskLevel = "LOW";
        else if (score < 0.6)
            riskLevel = "MODERATE";
        else if (score < 0.8)
            riskLevel = "HIGH";
        else
            riskLevel = "EXTREME";

        return Map.of(
                "score", score,
                "riskLevel", riskLevel,
                "breakdown", Map.of(
                        "locationRisk", Math.round(locationRisk * 100) / 100.0,
                        "weatherRisk", Math.round(weatherRisk * 100) / 100.0,
                        "claimHistory", recentClaims));
    }
}
