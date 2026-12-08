package com.ticketbooking.repository;

import com.ticketbooking.entity.MatchBooking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface MatchBookingRepository extends JpaRepository<MatchBooking, Long> {

    List<MatchBooking> findByUserUserIdOrderByBookingDateDesc(Long userId);

    List<MatchBooking> findByStatusAndBookingDateBefore(String status, LocalDateTime time);

    boolean existsByUserUserIdAndStatusAndSeatMatchMatchId(Long userId, String status, Long matchId);

    /** Locks the booking (SELECT ... FOR UPDATE) so it cannot be paid twice at the same time. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM MatchBooking b WHERE b.bookingId = :id")
    Optional<MatchBooking> findByIdForUpdate(@Param("id") Long id);
}
