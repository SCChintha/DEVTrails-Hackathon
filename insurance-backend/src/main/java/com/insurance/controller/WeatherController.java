package com.insurance.controller;

import com.insurance.config.JwtUtil;
import com.insurance.entity.TriggerEvent;
import com.insurance.entity.User;
import com.insurance.service.ClaimService;
import com.insurance.service.RiskScoringService;
import com.insurance.service.UserService;
import com.insurance.service.WeatherTriggerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/weather")
@CrossOrigin
public class WeatherController {

    @Autowired
    private WeatherTriggerService weatherTriggerService;

    @Autowired
    private ClaimService claimService;

    @Autowired
    private RiskScoringService riskScoringService;

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    private User getAuthUser(jakarta.servlet.http.HttpServletRequest req) {
        String token = req.getHeader("Authorization").substring(7);
        String email = jwtUtil.extractEmail(token);
        return userService.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping("/simulate-trigger")
    public ResponseEntity<?> simulateTrigger(@RequestBody Map<String, Object> body,
            jakarta.servlet.http.HttpServletRequest req) {
        try {
            User user = getAuthUser(req);

            double rainfall = body.containsKey("rainfall") ? Double.parseDouble(body.get("rainfall").toString()) : 0.0;
            int aqi = body.containsKey("aqi") ? Integer.parseInt(body.get("aqi").toString()) : 0;
            double temp = body.containsKey("temperature") ? Double.parseDouble(body.get("temperature").toString())
                    : 25.0;
            String condition = body.getOrDefault("condition", "Heavy Rain").toString();
            String location = body.getOrDefault("location", user.getLocation()).toString();

            Map<String, Object> triggerResult = weatherTriggerService.evaluateAndSave(
                    location, rainfall, aqi, temp, condition);

            Map<String, Object> riskResult = riskScoringService.computeRiskScore(user, rainfall, aqi);

            Map<String, Object> response = new HashMap<>(triggerResult);
            response.put("riskScore", riskResult.get("score"));
            response.put("riskLevel", riskResult.get("riskLevel"));

            if ((boolean) triggerResult.get("triggered")) {
                Long eventId = (Long) triggerResult.get("eventId");
                Map<String, Object> claimResult = claimService.processAutoClaim(user, eventId, location);
                response.put("claim", claimResult);
                response.put("claimAutoProcessed", true);
            } else {
                response.put("claimAutoProcessed", false);
                response.put("message", "Weather conditions below trigger threshold. No claim processed.");
            }

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/status")
    public ResponseEntity<?> getWeatherStatus() {
        List<TriggerEvent> events = weatherTriggerService.getRecentEvents();
        return ResponseEntity.ok(Map.of("recentEvents", events.stream().map(e -> Map.of(
                "id", e.getId(),
                "location", e.getLocation() != null ? e.getLocation() : "",
                "condition", e.getWeatherCondition() != null ? e.getWeatherCondition() : "",
                "rainfall", e.getRainfall() != null ? e.getRainfall() : 0,
                "aqi", e.getAqi() != null ? e.getAqi() : 0,
                "severity", e.getSeverity() != null ? e.getSeverity().name() : "UNKNOWN",
                "triggered", e.getTriggered() != null ? e.getTriggered() : false,
                "eventTime", e.getEventTime().toString())).toList()));
    }

    @GetMapping("/risk-score")
    public ResponseEntity<?> getRiskScore(jakarta.servlet.http.HttpServletRequest req) {
        try {
            User user = getAuthUser(req);
            Map<String, Object> riskResult = riskScoringService.computeRiskScore(user, 0.0, 0);
            return ResponseEntity.ok(riskResult);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
