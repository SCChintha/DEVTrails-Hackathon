package com.insurance.service;

import com.insurance.entity.User;
import com.insurance.repository.ClaimRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;

@Service
public class FraudDetectionService {

    @Autowired
    private ClaimRepository claimRepository;

    private static final int MAX_CLAIMS_PER_WEEK = 3;

    public Map<String, Object> detectFraud(User user, String location) {
        long claimsInLast7Days = claimRepository.countByUserAndClaimedAtAfter(
                user, LocalDateTime.now().minusDays(7));

        boolean tooManyClaims = claimsInLast7Days >= MAX_CLAIMS_PER_WEEK;

        boolean locationMismatch = user.getLocation() != null &&
                !user.getLocation().equalsIgnoreCase(location) &&
                !location.equalsIgnoreCase("unknown");

        boolean fraudFlagged = tooManyClaims || locationMismatch;

        String reason = "";
        if (tooManyClaims)
            reason += "High claim frequency (" + claimsInLast7Days + " in 7 days). ";
        if (locationMismatch)
            reason += "Location mismatch: registered=" + user.getLocation() + ", claim=" + location + ".";

        return Map.of(
                "fraudFlagged", fraudFlagged,
                "reason", reason.trim(),
                "claimsInLast7Days", claimsInLast7Days,
                "locationMismatch", locationMismatch);
    }
}
