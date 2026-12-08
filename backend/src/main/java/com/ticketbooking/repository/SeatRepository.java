package com.ticketbooking.repository;

import com.ticketbooking.entity.Seat;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findBySessionSessionIdOrderBySeatIdAsc(Long sessionId);

    Optional<Seat> findFirstBySessionMovieMovieIdAndSessionSessionDateGreaterThanEqualOrderByPriceAsc(Long movieId, LocalDate date);

    boolean existsBySessionSessionIdAndSeatNumber(Long sessionId, String seatNumber);

    /** Locks the seats (SELECT ... FOR UPDATE) so two orders cannot take the same seat at once. Sorted by id to avoid deadlocks. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Seat s WHERE s.seatId IN :ids ORDER BY s.seatId")
    List<Seat> findAllByIdForUpdate(@Param("ids") List<Long> ids);
}
