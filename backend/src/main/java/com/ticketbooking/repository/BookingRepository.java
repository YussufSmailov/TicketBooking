package com.ticketbooking.repository;

import com.ticketbooking.entity.Booking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserUserIdOrderByBookingDateDesc(Long userId);

    List<Booking> findByStatusAndBookingDateBefore(String status, LocalDateTime time);

    boolean existsByUserUserIdAndStatusAndSeatSessionMovieMovieId(Long userId, String status, Long movieId);

    /** Locks the booking (SELECT ... FOR UPDATE) so it cannot be paid twice at the same time. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.bookingId = :id")
    Optional<Booking> findByIdForUpdate(@Param("id") Long id);
}
