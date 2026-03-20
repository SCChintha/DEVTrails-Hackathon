package com.insurance.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "trigger_events")
@Data
@NoArgsConstructor
public class TriggerEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String location;

    private String weatherCondition;

    private Double rainfall;

    private Integer aqi;

    private Double temperature;

    @Enumerated(EnumType.STRING)
    private Severity severity;

    private Boolean triggered;

    private LocalDateTime eventTime = LocalDateTime.now();

    public enum Severity {
        LOW, MODERATE, HIGH, EXTREME
    }
}
