package com.ticketbooking.service;

import com.ticketbooking.dto.Achievement;
import com.ticketbooking.dto.AchievementsResponse;
import com.ticketbooking.dto.HistoryEvent;
import com.ticketbooking.entity.*;
import com.ticketbooking.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Service
public class JourneyService {

    private static final String PAID = "Confirmed";
    private static final int[] TIER_POINTS = {10, 25, 50, 100};

    private final BookingRepository bookingRepository;
    private final ConcertBookingRepository concertBookingRepository;
    private final MatchBookingRepository matchBookingRepository;
    private final ReviewRepository reviewRepository;
    private final FavouriteRepository favouriteRepository;
    private final UserService userService;

    public JourneyService(BookingRepository bookingRepository,
                          ConcertBookingRepository concertBookingRepository,
                          MatchBookingRepository matchBookingRepository,
                          ReviewRepository reviewRepository,
                          FavouriteRepository favouriteRepository,
                          UserService userService) {
        this.bookingRepository = bookingRepository;
        this.concertBookingRepository = concertBookingRepository;
        this.matchBookingRepository = matchBookingRepository;
        this.reviewRepository = reviewRepository;
        this.favouriteRepository = favouriteRepository;
        this.userService = userService;
    }

    private static class Visit {
        String type;
        Long eventId;
        String title;
        String subtitle;
        LocalDate date;
        LocalTime time;
        String place;
        String city;
        String posterUrl;
        String homeLogoUrl;
        String awayLogoUrl;
        String genre;
        boolean premiere;
        Set<String> moods = new HashSet<>();
        Set<String> teams = new HashSet<>();
        List<String> seats = new ArrayList<>();
        BigDecimal spent = BigDecimal.ZERO;

        boolean isPast() {
            LocalDateTime start = LocalDateTime.of(date, time != null ? time : LocalTime.MIDNIGHT);
            return start.isBefore(LocalDateTime.now());
        }
    }

    private List<Visit> collectVisits(Long userId) {
        Map<String, Visit> visits = new LinkedHashMap<>();

        for (Booking booking : bookingRepository.findByUserUserIdOrderByBookingDateDesc(userId)) {
            if (!PAID.equals(booking.getStatus())) continue;
            Seat seat = booking.getSeat();
            MovieSession session = seat.getSession();
            Movie movie = session.getMovie();
            Visit visit = visits.computeIfAbsent("cinema-" + session.getSessionId(), key -> {
                Visit v = new Visit();
                MovieDetails details = movie.getDetails();
                v.type = "movie";
                v.eventId = movie.getMovieId();
                v.title = movie.getTitle();
                v.genre = details != null ? details.getGenre() : null;
                v.subtitle = v.genre != null ? v.genre + ", " + movie.getAgeRating() : movie.getAgeRating();
                v.date = session.getSessionDate();
                v.time = session.getSessionTime();
                v.place = "Hall " + session.getHallNumber();
                v.posterUrl = details != null ? details.getPosterUrl() : null;
                v.premiere = details != null && details.isPremiere();
                if (details != null && details.getMoods() != null) {
                    for (String mood : details.getMoods().split(",")) {
                        if (!mood.isBlank()) v.moods.add(mood.trim());
                    }
                }
                return v;
            });
            visit.seats.add(seat.getSeatNumber());
            visit.spent = visit.spent.add(seat.getPrice());
        }

        for (ConcertBooking booking : concertBookingRepository.findByUserUserIdOrderByBookingDateDesc(userId)) {
            if (!PAID.equals(booking.getStatus())) continue;
            ConcertSeat seat = booking.getSeat();
            Concert concert = seat.getConcert();
            Visit visit = visits.computeIfAbsent("concert-" + concert.getConcertId(), key -> {
                Visit v = new Visit();
                v.type = "concert";
                v.eventId = concert.getConcertId();
                v.title = concert.getArtist();
                v.subtitle = concert.getTitle();
                v.genre = concert.getGenre();
                v.date = concert.getConcertDate();
                v.time = concert.getConcertTime();
                v.place = concert.getVenue();
                v.city = concert.getCity();
                v.posterUrl = concert.getPosterUrl();
                return v;
            });
            visit.seats.add(seat.getZone() + " " + seat.getSeatNumber());
            visit.spent = visit.spent.add(seat.getPrice());
        }

        for (MatchBooking booking : matchBookingRepository.findByUserUserIdOrderByBookingDateDesc(userId)) {
            if (!PAID.equals(booking.getStatus())) continue;
            MatchSeat seat = booking.getSeat();
            FootballMatch match = seat.getMatch();
            Visit visit = visits.computeIfAbsent("match-" + match.getMatchId(), key -> {
                Visit v = new Visit();
                v.type = "match";
                v.eventId = match.getMatchId();
                v.title = match.getHomeTeam().getName() + " — " + match.getAwayTeam().getName();
                v.subtitle = match.getTournament() + (match.getRoundName() != null ? ", " + match.getRoundName() : "");
                v.date = match.getMatchDate();
                v.time = match.getMatchTime();
                v.place = match.getHomeTeam().getStadium();
                v.city = match.getHomeTeam().getCity();
                v.posterUrl = match.getPosterUrl();
                v.homeLogoUrl = match.getHomeTeam().getLogoUrl();
                v.awayLogoUrl = match.getAwayTeam().getLogoUrl();
                v.teams.add(match.getHomeTeam().getName());
                v.teams.add(match.getAwayTeam().getName());
                return v;
            });
            visit.seats.add(seat.getSector() + " " + seat.getSeatNumber());
            visit.spent = visit.spent.add(seat.getPrice());
        }

        return new ArrayList<>(visits.values());
    }

    @Transactional(readOnly = true)
    public List<HistoryEvent> getHistory(String userEmail) {
        User user = userService.getByEmail(userEmail);
        Map<String, Integer> myRatings = new HashMap<>();
        for (Review review : reviewRepository.findByUserUserId(user.getUserId())) {
            myRatings.put(review.getEventType() + "-" + review.getEventId(), review.getRating());
        }

        List<HistoryEvent> events = new ArrayList<>();
        for (Visit visit : collectVisits(user.getUserId())) {
            events.add(new HistoryEvent(visit.type, visit.eventId, visit.title, visit.subtitle, visit.date, visit.time,
                    visit.place, visit.city, visit.posterUrl, visit.homeLogoUrl, visit.awayLogoUrl,
                    visit.seats, visit.spent, visit.isPast(), myRatings.get(visit.type + "-" + visit.eventId)));
        }
        events.sort(Comparator.comparing(HistoryEvent::date).thenComparing(HistoryEvent::time,
                Comparator.nullsFirst(Comparator.naturalOrder())).reversed());
        return events;
    }

    @Transactional(readOnly = true)
    public AchievementsResponse getAchievements(String userEmail) {
        User user = userService.getByEmail(userEmail);
        List<Visit> visits = collectVisits(user.getUserId());
        List<Review> reviews = reviewRepository.findByUserUserId(user.getUserId());
        int favourites = favouriteRepository.findByUserUserIdOrderByCreatedAtDesc(user.getUserId()).size();

        Set<Long> movies = new HashSet<>();
        Set<Long> concerts = new HashSet<>();
        Set<Long> matches = new HashSet<>();
        Set<String> genres = new HashSet<>();
        Set<String> moods = new HashSet<>();
        Set<String> stadiums = new HashSet<>();
        Set<String> cities = new HashSet<>();
        Set<String> categories = new HashSet<>();
        Map<String, Integer> teamVisits = new HashMap<>();
        int together = 0;
        int nightVisits = 0;
        int morningVisits = 0;
        int premieres = 0;
        int familyFilms = 0;
        BigDecimal spent = BigDecimal.ZERO;

        for (Visit visit : visits) {
            categories.add(visit.type);
            spent = spent.add(visit.spent);
            if (visit.seats.size() >= 2) together++;
            if (visit.time != null && !visit.time.isBefore(LocalTime.of(21, 0))) nightVisits++;
            if (visit.time != null && visit.time.isBefore(LocalTime.NOON)) morningVisits++;
            if (visit.city != null) cities.add(visit.city);
            switch (visit.type) {
                case "movie" -> {
                    movies.add(visit.eventId);
                    if (visit.genre != null) genres.add(visit.genre);
                    moods.addAll(visit.moods);
                    if (visit.premiere) premieres++;
                    if (visit.moods.contains("family")) familyFilms++;
                }
                case "concert" -> concerts.add(visit.eventId);
                case "match" -> {
                    matches.add(visit.eventId);
                    stadiums.add(visit.place);
                    for (String team : visit.teams) teamVisits.merge(team, 1, Integer::sum);
                }
                default -> { }
            }
        }

        int bestTeam = teamVisits.values().stream().max(Integer::compare).orElse(0);
        long writtenReviews = reviews.stream().filter(review -> review.getComment() != null && !review.getComment().isBlank()).count();
        int spentThousands = spent.divide(BigDecimal.valueOf(1000), java.math.RoundingMode.DOWN).intValue();

        List<Achievement> list = new ArrayList<>();
        tiers(list, "films", movies.size(), 1, 3, 10, 25);
        tiers(list, "concerts", concerts.size(), 1, 3, 10);
        tiers(list, "matches", matches.size(), 1, 3, 10);
        tiers(list, "reviews", reviews.size(), 1, 3, 10);
        tiers(list, "writer", (int) writtenReviews, 5);
        tiers(list, "favourites", favourites, 1, 5, 15);
        tiers(list, "genres", genres.size(), 3, 6);
        tiers(list, "moods", moods.size(), 5);
        tiers(list, "allRounder", categories.size(), 3);
        tiers(list, "together", together, 1, 5);
        tiers(list, "nightOwl", nightVisits, 3);
        tiers(list, "earlyBird", morningVisits, 3);
        tiers(list, "premieres", premieres, 1, 5);
        tiers(list, "family", familyFilms, 3);
        tiers(list, "loyalFan", bestTeam, 3);
        tiers(list, "stadiums", stadiums.size(), 3);
        tiers(list, "traveller", cities.size(), 2);
        tiers(list, "bigSpender", spentThousands, 50, 150);

        int points = list.stream().filter(Achievement::unlocked).mapToInt(Achievement::points).sum();
        int unlocked = (int) list.stream().filter(Achievement::unlocked).count();
        return new AchievementsResponse(points, unlocked, list.size(), list);
    }

    private void tiers(List<Achievement> list, String group, int progress, int... goals) {
        for (int i = 0; i < goals.length; i++) {
            int goal = goals[i];
            int points = TIER_POINTS[Math.min(i, TIER_POINTS.length - 1)];
            list.add(new Achievement(group + "-" + (i + 1), group, i + 1, Math.min(progress, goal), goal, points, progress >= goal));
        }
    }
}
