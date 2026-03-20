package com.insurance.repository;

import com.insurance.entity.Policy;
import com.insurance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PolicyRepository extends JpaRepository<Policy, Long> {
    List<Policy> findByUser(User user);
    Optional<Policy> findByUserAndStatus(User user, Policy.PolicyStatus status);
}
