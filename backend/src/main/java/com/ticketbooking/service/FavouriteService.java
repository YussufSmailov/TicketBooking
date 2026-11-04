package com.ticketbooking.service;

import com.ticketbooking.dto.HomeCard;
import com.ticketbooking.entity.Favourite;
import com.ticketbooking.entity.User;
import com.ticketbooking.repository.ConcertRepository;
import com.ticketbooking.repository.FavouriteRepository;
import com.ticketbooking.repository.FootballMatchRepository;
import com.ticketbooking.repository.MovieRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class FavouriteService {

    private final FavouriteRepository favouriteRepository;
    private final MovieRepository movieRepository;
    private final ConcertRepository concertRepository;
    private final FootballMatchRepository matchRepository;
    private final HomeService homeService;
    private final UserService userService;

    public FavouriteService(FavouriteRepository favouriteRepository,
                            MovieRepository movieRepository,
                            ConcertRepository concertRepository,
                            FootballMatchRepository matchRepository,
                            HomeService homeService,
                            UserService userService) {
        this.favouriteRepository = favouriteRepository;
        this.movieRepository = movieRepository;
        this.concertRepository = concertRepository;
        this.matchRepository = matchRepository;
        this.homeService = homeService;
        this.userService = userService;
    }

    public List<HomeCard> getFavourites(String userEmail) {
        User user = userService.getByEmail(userEmail);
        List<HomeCard> cards = new ArrayList<>();
        for (Favourite favourite : favouriteRepository.findByUserUserIdOrderByCreatedAtDesc(user.getUserId())) {
            toCard(favourite.getEventType(), favourite.getEventId()).ifPresent(cards::add);
        }
        return cards;
    }

    @Transactional
    public void addFavourite(String userEmail, String eventType, Long eventId) {
        if (toCard(eventType, eventId).isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found");
        }
        User user = userService.getByEmail(userEmail);
        if (favouriteRepository.existsByUserUserIdAndEventTypeAndEventId(user.getUserId(), eventType, eventId)) {
            return;
        }
        Favourite favourite = new Favourite();
        favourite.setUser(user);
        favourite.setEventType(eventType);
        favourite.setEventId(eventId);
        favourite.setCreatedAt(LocalDateTime.now());
        favouriteRepository.save(favourite);
    }

    @Transactional
    public void removeFavourite(String userEmail, String eventType, Long eventId) {
        User user = userService.getByEmail(userEmail);
        favouriteRepository.deleteByUserUserIdAndEventTypeAndEventId(user.getUserId(), eventType, eventId);
    }

    public void deleteFavouritesOf(String eventType, Long eventId) {
        favouriteRepository.deleteByEventTypeAndEventId(eventType, eventId);
    }

    private Optional<HomeCard> toCard(String eventType, Long eventId) {
        return switch (eventType) {
            case "movie" -> movieRepository.findById(eventId).map(homeService::movieCard);
            case "concert" -> concertRepository.findById(eventId).map(homeService::concertCard);
            case "match" -> matchRepository.findById(eventId).map(homeService::matchCard);
            default -> throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown event type");
        };
    }
}
