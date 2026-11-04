package com.ticketbooking.repository;

import com.ticketbooking.entity.Favourite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface FavouriteRepository extends JpaRepository<Favourite, Long> {

    List<Favourite> findByUserUserIdOrderByCreatedAtDesc(Long userId);

    boolean existsByUserUserIdAndEventTypeAndEventId(Long userId, String eventType, Long eventId);

    @Transactional
    void deleteByUserUserIdAndEventTypeAndEventId(Long userId, String eventType, Long eventId);

    @Transactional
    void deleteByEventTypeAndEventId(String eventType, Long eventId);
}
