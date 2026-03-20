package com.insurance.service;

import com.insurance.entity.TriggerEvent;
import com.insurance.repository.TriggerEventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class WeatherTriggerService {

    @Autowired
    private TriggerEventRepository triggerEventRepository;

    private static final double RAIN_THRESHOLD_HIGH = 50.0;
    private static final double RAIN_THRESHOLD_EXTREME = 100.0;
    private static final int AQI_THRESHOLD_HIGH = 200;
    private static final int AQI_THRESHOLD_EXTREME = 300;

    public Map<String, Object> evaluateAndSave(String location, Double rainfall, Integer aqi,
            Double temperature, String weatherCondition) {
        TriggerEvent.Severity severity = computeSeverity(rainfall, aqi);
        boolean triggered = severity != TriggerEvent.Severity.LOW;

        TriggerEvent event = new TriggerEvent();
        event.setLocation(location);
        event.setRainfall(rainfall);
        event.setAqi(aqi);
        event.setTemperature(temperature);
        event.setWeatherCondition(weatherCondition);
        event.setSeverity(severity);
        event.setTriggered(triggered);
        triggerEventRepository.save(event);

        return Map.of(
                "triggered", triggered,
                "severity", severity.name(),
                "reason", buildReason(rainfall, aqi),
                "eventId", event.getId());
    }

    private TriggerEvent.Severity computeSeverity(Double rainfall, Integer aqi) {
        if (rainfall != null && rainfall >= RAIN_THRESHOLD_EXTREME)
            return TriggerEvent.Severity.EXTREME;
        if (aqi != null && aqi >= AQI_THRESHOLD_EXTREME)
            return TriggerEvent.Severity.EXTREME;
        if (rainfall != null && rainfall >= RAIN_THRESHOLD_HIGH)
            return TriggerEvent.Severity.HIGH;
        if (aqi != null && aqi >= AQI_THRESHOLD_HIGH)
            return TriggerEvent.Severity.HIGH;
        if (rainfall != null && rainfall >= 25.0)
            return TriggerEvent.Severity.MODERATE;
        return TriggerEvent.Severity.LOW;
    }

    private String buildReason(Double rainfall, Integer aqi) {
        if (rainfall != null && rainfall >= RAIN_THRESHOLD_EXTREME)
            return "Extreme rainfall: " + rainfall + "mm";
        if (aqi != null && aqi >= AQI_THRESHOLD_EXTREME)
            return "Hazardous AQI: " + aqi;
        if (rainfall != null && rainfall >= RAIN_THRESHOLD_HIGH)
            return "Heavy rainfall: " + rainfall + "mm";
        if (aqi != null && aqi >= AQI_THRESHOLD_HIGH)
            return "Very unhealthy AQI: " + aqi;
        return "Conditions below trigger threshold";
    }

    public List<TriggerEvent> getRecentEvents() {
        return triggerEventRepository.findTop10ByOrderByEventTimeDesc();
    }
}
