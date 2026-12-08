package com.ticketbooking.repository;

import com.ticketbooking.entity.ConcertSeat;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConcertSeatRepository extends JpaRepository<ConcertSeat, Long> {

    List<ConcertSeat> findByConcertConcertIdOrderBySeatIdAsc(Long concertId);

    Optional<ConcertSeat> findFirstByConcertConcertIdOrderByPriceAsc(Long concertId);

    boolean existsByConcertConcertIdAndZoneAndSeatNumber(Long concertId, String zone, String seatNumber);

    /** Locks the seats (SELECT ... FOR UPDATE) so two orders cannot take the same seat at once. Sorted by id to avoid deadlocks. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM ConcertSeat s WHERE s.seatId IN :ids ORDER BY s.seatId")
    List<ConcertSeat> findAllByIdForUpdate(@Param("ids") List<Long> ids);
}
