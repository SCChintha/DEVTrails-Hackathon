package com.insurance.repository;

import com.insurance.entity.TriggerEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TriggerEventRepository extends JpaRepository<TriggerEvent, Long> {
    List<TriggerEvent> findByLocationAndTriggeredTrue(String location);
    List<TriggerEvent> findTop10ByOrderByEventTimeDesc();
}
