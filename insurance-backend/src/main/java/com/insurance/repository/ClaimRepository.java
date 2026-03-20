package com.insurance.repository;

import com.insurance.entity.Claim;
import com.insurance.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface ClaimRepository extends JpaRepository<Claim, Long> {
    List<Claim> findByUserOrderByClaimedAtDesc(User user);
    long countByUserAndClaimedAtAfter(User user, LocalDateTime after);
    List<Claim> findAll();
}
