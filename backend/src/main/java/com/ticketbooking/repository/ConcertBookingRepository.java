package com.ticketbooking.repository;

import com.ticketbooking.entity.ConcertBooking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ConcertBookingRepository extends JpaRepository<ConcertBooking, Long> {

    List<ConcertBooking> findByUserUserIdOrderByBookingDateDesc(Long userId);

    List<ConcertBooking> findByStatusAndBookingDateBefore(String status, LocalDateTime time);

    boolean existsByUserUserIdAndStatusAndSeatConcertConcertId(Long userId, String status, Long concertId);

    /** Locks the booking (SELECT ... FOR UPDATE) so it cannot be paid twice at the same time. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM ConcertBooking b WHERE b.bookingId = :id")
    Optional<ConcertBooking> findByIdForUpdate(@Param("id") Long id);
}
