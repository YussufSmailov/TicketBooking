package com.ticketbooking.repository;

import com.ticketbooking.entity.MatchSeat;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MatchSeatRepository extends JpaRepository<MatchSeat, Long> {

    List<MatchSeat> findByMatchMatchIdOrderBySeatIdAsc(Long matchId);

    Optional<MatchSeat> findFirstByMatchMatchIdOrderByPriceAsc(Long matchId);

    boolean existsByMatchMatchIdAndSectorAndSeatNumber(Long matchId, String sector, String seatNumber);

    /** Locks the seats (SELECT ... FOR UPDATE) so two orders cannot take the same seat at once. Sorted by id to avoid deadlocks. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM MatchSeat s WHERE s.seatId IN :ids ORDER BY s.seatId")
    List<MatchSeat> findAllByIdForUpdate(@Param("ids") List<Long> ids);
}
