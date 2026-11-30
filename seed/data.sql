INSERT INTO users (full_name, email, phone) VALUES
('Amina Seitkali', 'amina@gmail.com', '+77011234567'),
('Arman Zhaksylyk', 'arman@mail.kz', '+77029876543'),
('Dana Nurlanovna', 'dana@gmail.com', '+77075554433');

INSERT INTO movies (title, duration_min, age_rating) VALUES
('The Hunger Games: Sunrise on the Reaping', 158, '16+'),
('Avengers: Doomsday', 165, '12+'),
('Dune: Part Three', 150, '12+'),
('The Odyssey', 173, '16+'),
('Spider-Man: Brand New Day', 145, '12+'),
('Toy Story 5', 102, '6+'),
('Supergirl', 108, '12+'),
('The Super Mario Galaxy Movie', 98, '6+'),
('Project Hail Mary', 156, '12+'),
('Michael', 127, '16+'),
('The Mandalorian and Grogu', 132, '12+'),
('The Devil Wears Prada 2', 119, '12+'),
('Minions & Monsters', 90, '0+'),
('Moana', 115, '6+'),
('Street Fighter', 121, '16+'),
('Kulpash', 105, '16+'),
('The Psychologist', 98, '16+'),
('Sonyra', 112, '16+'),
('Umytpa', 104, '12+'),
('Toqyldaq', 101, '18+'),
('Bazha at the Movies', 96, '16+'),
('I Play Rocky', 118, '18+'),
('Mochy', 94, '6+'),
('The Cat in the Hat', 92, '6+'),
('Ebenezer', 116, '16+'),
('Bauyr', 99, '14+'),
('How to Rob a Bank', 112, '18+'),
('Zamanback 2', 108, '18+'),
('Turbozavry: The Movie', 80, '6+'),
('Perfect Storm', 104, '18+'),
('Love Has No Age', 97, '14+'),
('Kolotun and the Magic Kingdom', 88, '6+'),
('The Further Adventures of Cliff Booth', 135, '18+'),
('Spa Weekend', 95, '18+'),
('Penguin''s Adventure', 84, '6+'),
('Salmokji', 95, '18+'),
('Les Misérables', 140, '18+'),
('Wicker', 104, '18+'),
('Mother: Evil Within', 96, '18+'),
('The Beloved', 120, '18+');

INSERT INTO movie_details (movie_id, description, poster_url, genre, release_date, is_premiere) VALUES
(1, 'A prequel to The Hunger Games based on the novel by Suzanne Collins. The 50th Hunger Games and the second Quarter Quell: sixteen-year-old Haymitch Abernathy of District 12 enters an arena with twice the usual number of tributes. Directed by Francis Lawrence, starring Joseph Zada, Jesse Plemons, Ralph Fiennes and Elle Fanning.', '/images/movies/hunger-games-sunrise.jpg', 'Sci-Fi', DATE '2026-11-20', TRUE),
(2, 'The Avengers, Wakandans, the Fantastic Four, the New Avengers and the X-Men gather from across universes to stop Doctor Doom as the multiverse collapses. Directed by Anthony and Joe Russo, with Robert Downey Jr. as Doom.', '/images/movies/avengers-doomsday.jpg', 'Sci-Fi', DATE '2026-12-18', TRUE),
(3, 'The finale of Denis Villeneuve''s trilogy, based on Frank Herbert''s Dune Messiah. Paul Atreides has become emperor of the Known Universe and now pays the price of his rise: conspiracies, rebellion and visions of a war he cannot stop. Starring Timothée Chalamet.', '/images/movies/dune-part-three.jpg', 'Sci-Fi', DATE '2026-12-18', TRUE),
(4, 'Christopher Nolan adapts Homer''s epic. After the Trojan War, Odysseus, king of Ithaca (Matt Damon), fights his way home through storms and mythical creatures to return to his wife Penelope (Anne Hathaway). Also starring Tom Holland, Robert Pattinson, Zendaya and Charlize Theron.', '/images/movies/the-odyssey.jpg', 'Adventure', DATE '2026-07-17', TRUE),
(5, 'Peter Parker is on his own: nobody remembers who he is, and he spends all his time protecting New York. Directed by Destin Daniel Cretton, starring Tom Holland, Zendaya, Sadie Sink, Jon Bernthal and Mark Ruffalo.', '/images/movies/spider-man-brand-new-day.jpg', 'Sci-Fi', DATE '2026-07-31', TRUE),
(6, 'Two years after the fourth film, Bonnie has a new favourite: a tablet called Lilypad. Jessie, Woody, Buzz Lightyear and the other toys try to prove they still have a place next to the gadget. Directed by Andrew Stanton, Pixar.', '/images/movies/toy-story-5.jpg', 'Animation', DATE '2026-06-19', FALSE),
(7, 'Kara Zor-El travels across the galaxy to find the enemy who wounded her dog Krypto. The second film of the new DC Universe: directed by Craig Gillespie, starring Milly Alcock, with Matthias Schoenaerts and Jason Momoa.', '/images/movies/supergirl.jpg', 'Sci-Fi', DATE '2026-06-26', TRUE),
(8, 'The sequel to The Super Mario Bros. Movie from Illumination and Nintendo. Mario, Luigi and their friends head into space, where they must face Bowser and his son Bowser Jr.', '/images/movies/super-mario-galaxy.jpg', 'Animation', DATE '2026-04-01', FALSE),
(9, 'Based on the novel by Andy Weir. Schoolteacher Ryland Grace (Ryan Gosling) wakes up aboard an interstellar ship with no memory of how he got there, and slowly realises that the fate of Earth depends on his mission. Directed by Phil Lord and Christopher Miller.', '/images/movies/project-hail-mary.jpg', 'Sci-Fi', DATE '2026-03-20', FALSE),
(10, 'Antoine Fuqua''s biopic of Michael Jackson: from The Jackson 5 in the 1960s to the Bad world tour in the late 1980s. Jackson is played by his nephew Jaafar Jackson, with Colman Domingo, Miles Teller and Mike Myers.', '/images/movies/michael.png', 'Biography', DATE '2026-04-24', FALSE),
(11, 'A feature-length continuation of The Mandalorian from the Star Wars universe. Din Djarin (Pedro Pascal) and his young ward Grogu set off on a new adventure. Directed by Jon Favreau, also starring Sigourney Weaver and Jeremy Allen White.', '/images/movies/mandalorian-and-grogu.jpg', 'Sci-Fi', DATE '2026-05-22', FALSE),
(12, 'Twenty years later, Andy Sachs (Anne Hathaway) helps Miranda Priestly (Meryl Streep) keep Runway magazine afloat in a new media landscape and under corporate pressure. Emily Blunt and Stanley Tucci are back too.', '/images/movies/devil-wears-prada-2.png', 'Comedy', DATE '2026-05-01', FALSE),
(13, '1927: Hollywood is moving from silent films to talkies. The Minions dream of making it big in the movies and, chasing fame, unleash real monsters. The third Minions film and the seventh in the Despicable Me franchise, directed by Pierre Coffin.', '/images/movies/minions-and-monsters.jpg', 'Animation', DATE '2026-07-01', FALSE),
(14, 'A live-action version of the 2016 Disney animated film. Chief''s daughter Moana (Catherine Laga''aia) sails into the open ocean to save her people and meets the demigod Maui, once again played by Dwayne Johnson.', '/images/movies/moana.jpg', 'Adventure', DATE '2026-07-10', FALSE),
(15, 'An adaptation of Capcom''s iconic fighting game series. Chun-Li (Callina Liang) brings fighters Ryu and Ken Masters to a tournament to challenge the dictator M. Bison. Also starring Jason Momoa, Roman Reigns and 50 Cent.', '/images/movies/street-fighter.jpg', 'Action', DATE '2026-10-16', TRUE),
(16, 'A new Kazakh drama, now in cinemas across the country.', '/images/movies/kulpash.webp', 'Drama', CURRENT_DATE - 6, TRUE),
(17, 'A Kazakh comedy about a therapist whose own life needs more help than his clients''.', '/images/movies/psiholog.webp', 'Comedy', CURRENT_DATE - 12, FALSE),
(18, 'A Kazakh drama, now showing in cinemas across Kazakhstan.', '/images/movies/sonyra.webp', 'Drama', CURRENT_DATE - 9, FALSE),
(19, 'A Kazakh family drama. The title means "Don''t forget".', '/images/movies/umytpa.webp', 'Drama', CURRENT_DATE - 4, FALSE),
(20, 'A Kazakh mystical drama with a dark, unsettling atmosphere.', '/images/movies/toqyldaq.webp', 'Horror', CURRENT_DATE - 3, FALSE),
(21, 'A Kazakh comedy about two brothers-in-law and one very eventful trip to the cinema.', '/images/movies/bazha-kinoda.webp', 'Comedy', CURRENT_DATE - 15, FALSE),
(22, 'The story of how a struggling young Sylvester Stallone fought to make Rocky and to star in it himself.', '/images/movies/i-play-rocky.webp', 'Biography', CURRENT_DATE - 2, TRUE),
(23, 'A French family comedy about the ugliest dog in the world and the people who learn to love him.', '/images/movies/mochy.webp', 'Comedy', CURRENT_DATE - 8, FALSE),
(24, 'An animated adaptation of Dr. Seuss: a mischievous cat in a striped hat turns a rainy day upside down.', '/images/movies/cat-in-the-hat.webp', 'Animation', CURRENT_DATE - 1, TRUE),
(25, 'A new take on Dickens'' A Christmas Carol: the miser Scrooge is visited by three spirits on Christmas Eve.', '/images/movies/ebenezer.webp', 'Drama', CURRENT_DATE - 5, FALSE),
(26, 'A Kazakh comedy about brothers, family ties and everything that gets in the way.', '/images/movies/bauyr.webp', 'Comedy', CURRENT_DATE - 18, FALSE),
(27, 'A heist thriller: a group of amateurs plans a bank robbery that quickly spirals out of control.', '/images/movies/how-to-rob-a-bank.webp', 'Crime', CURRENT_DATE - 11, FALSE),
(28, 'The sequel to the Kazakh hit comedy about friends who get a second chance to relive the past.', '/images/movies/zamanback-2.webp', 'Comedy', CURRENT_DATE - 20, FALSE),
(29, 'The dinosaur cars from the popular animated series go on their first big-screen adventure.', '/images/movies/turbozavry.webp', 'Animation', CURRENT_DATE - 7, FALSE),
(30, 'A survival thriller set in the mountains as a deadly storm traps a group of hikers.', '/images/movies/perfect-storm.webp', 'Thriller', CURRENT_DATE - 4, FALSE),
(31, 'A Kazakh romantic comedy proving that love can arrive at any age.', '/images/movies/mahabbat-zhasqa-qaramaidy.webp', 'Comedy', CURRENT_DATE - 10, FALSE),
(32, 'A family fantasy adventure in a magic kingdom full of strange creatures.', '/images/movies/kolotun.webp', 'Adventure', CURRENT_DATE - 6, FALSE),
(33, 'David Fincher directs Brad Pitt, who returns as stuntman Cliff Booth in a story written by Quentin Tarantino.', '/images/movies/cliff-booth.webp', 'Action', CURRENT_DATE - 3, TRUE),
(34, 'A bachelorette weekend at a country spa goes completely off the rails.', '/images/movies/spa-weekend.webp', 'Comedy', CURRENT_DATE - 13, FALSE),
(35, 'A family adventure about a young penguin who ends up far from home.', '/images/movies/penguin-adventures.webp', 'Animation', CURRENT_DATE - 9, FALSE),
(36, 'A Korean horror film set around a quiet reservoir with a very dark legend.', '/images/movies/salmokji.webp', 'Horror', CURRENT_DATE - 5, FALSE),
(37, 'Victor Hugo''s story of Jean Valjean, a former convict trying to start a new life in nineteenth-century France.', '/images/movies/les-miserables.webp', 'Drama', CURRENT_DATE - 14, FALSE),
(38, 'A lonely fisherwoman commissions a husband woven from wicker, and the village does not take it well.', '/images/movies/wicker.webp', 'Drama', CURRENT_DATE - 7, FALSE),
(39, 'An Indonesian horror film: a family begins to suspect the woman at home is not really their mother.', '/images/movies/mother-evil-within.webp', 'Horror', CURRENT_DATE - 2, FALSE),
(40, 'A Spanish drama about love, family and the past, now showing in Kazakhstan.', '/images/movies/el-ser-querido.webp', 'Drama', CURRENT_DATE - 8, FALSE);

UPDATE movie_details SET moods = 'adrenaline,epic,friends' WHERE movie_id = 1;
UPDATE movie_details SET moods = 'adrenaline,epic,friends' WHERE movie_id = 2;
UPDATE movie_details SET moods = 'epic,mind' WHERE movie_id = 3;
UPDATE movie_details SET moods = 'epic,adrenaline' WHERE movie_id = 4;
UPDATE movie_details SET moods = 'adrenaline,friends,funny' WHERE movie_id = 5;
UPDATE movie_details SET moods = 'family,funny,feelgood' WHERE movie_id = 6;
UPDATE movie_details SET moods = 'adrenaline,family' WHERE movie_id = 7;
UPDATE movie_details SET moods = 'family,funny,feelgood' WHERE movie_id = 8;
UPDATE movie_details SET moods = 'mind,inspiring,feelgood' WHERE movie_id = 9;
UPDATE movie_details SET moods = 'inspiring,sad,date' WHERE movie_id = 10;
UPDATE movie_details SET moods = 'adrenaline,family,epic' WHERE movie_id = 11;
UPDATE movie_details SET moods = 'funny,date,feelgood' WHERE movie_id = 12;
UPDATE movie_details SET moods = 'family,funny' WHERE movie_id = 13;
UPDATE movie_details SET moods = 'family,feelgood,epic' WHERE movie_id = 14;
UPDATE movie_details SET moods = 'adrenaline,friends' WHERE movie_id = 15;
UPDATE movie_details SET moods = 'local,sad' WHERE movie_id = 16;
UPDATE movie_details SET moods = 'local,funny,friends' WHERE movie_id = 17;
UPDATE movie_details SET moods = 'local,sad' WHERE movie_id = 18;
UPDATE movie_details SET moods = 'local,family,sad' WHERE movie_id = 19;
UPDATE movie_details SET moods = 'local,scary' WHERE movie_id = 20;
UPDATE movie_details SET moods = 'local,funny,friends' WHERE movie_id = 21;
UPDATE movie_details SET moods = 'inspiring,date' WHERE movie_id = 22;
UPDATE movie_details SET moods = 'family,funny,feelgood' WHERE movie_id = 23;
UPDATE movie_details SET moods = 'family,funny,feelgood' WHERE movie_id = 24;
UPDATE movie_details SET moods = 'mind,sad,date' WHERE movie_id = 25;
UPDATE movie_details SET moods = 'local,funny,family' WHERE movie_id = 26;
UPDATE movie_details SET moods = 'adrenaline,friends' WHERE movie_id = 27;
UPDATE movie_details SET moods = 'local,funny,friends' WHERE movie_id = 28;
UPDATE movie_details SET moods = 'family,funny' WHERE movie_id = 29;
UPDATE movie_details SET moods = 'adrenaline,scary' WHERE movie_id = 30;
UPDATE movie_details SET moods = 'local,funny,date,feelgood' WHERE movie_id = 31;
UPDATE movie_details SET moods = 'family,feelgood' WHERE movie_id = 32;
UPDATE movie_details SET moods = 'adrenaline,friends' WHERE movie_id = 33;
UPDATE movie_details SET moods = 'funny,friends' WHERE movie_id = 34;
UPDATE movie_details SET moods = 'family,feelgood' WHERE movie_id = 35;
UPDATE movie_details SET moods = 'scary' WHERE movie_id = 36;
UPDATE movie_details SET moods = 'sad,epic,date' WHERE movie_id = 37;
UPDATE movie_details SET moods = 'mind,date' WHERE movie_id = 38;
UPDATE movie_details SET moods = 'scary' WHERE movie_id = 39;
UPDATE movie_details SET moods = 'sad,date' WHERE movie_id = 40;

INSERT INTO sessions (movie_id, session_date, session_time, hall_number)
SELECT m.movie_id,
       CURRENT_DATE + d.day_no,
       t.show_time,
       1 + ((m.movie_id + t.slot_no) % 5)
FROM movies m
JOIN movie_details md ON md.movie_id = m.movie_id
CROSS JOIN generate_series(0, 40) AS d (day_no)
CROSS JOIN (VALUES (1, TIME '11:30'), (2, TIME '14:10'), (3, TIME '16:50'), (4, TIME '19:20'), (5, TIME '21:55')) AS t (slot_no, show_time)
WHERE (d.day_no + m.movie_id) % 3 = 0
  AND (t.slot_no + m.movie_id) % 5 IN (0, 2, 4)
  AND CURRENT_DATE + d.day_no >= md.release_date
  AND (d.day_no <= 13 OR CURRENT_DATE + d.day_no < md.release_date + 3)
  AND (CURRENT_DATE + d.day_no) + t.show_time > LOCALTIMESTAMP + INTERVAL '30 minutes'
ORDER BY CURRENT_DATE + d.day_no, t.show_time, m.movie_id;

INSERT INTO sessions (movie_id, session_date, session_time, hall_number) VALUES
(14, CURRENT_DATE - 140, '14:10', 5),
(6, CURRENT_DATE - 120, '11:30', 1),
(12, CURRENT_DATE - 90, '16:50', 3),
(11, CURRENT_DATE - 60, '21:55', 2),
(9, CURRENT_DATE - 50, '19:20', 2),
(10, CURRENT_DATE - 38, '21:55', 4),
(4, CURRENT_DATE - 25, '19:20', 1);

INSERT INTO seats (session_id, seat_number, price, status)
SELECT s.session_id,
       r.row_no || '-' || n.seat_no,
       CASE WHEN r.row_no >= 9 THEN 3500 WHEN r.row_no >= 4 THEN 2500 ELSE 2000 END,
       'Available'
FROM sessions s
CROSS JOIN (VALUES (1, 10), (2, 12), (3, 12), (4, 14), (5, 14), (6, 16), (7, 16), (8, 18), (9, 18), (10, 20)) AS r (row_no, row_length)
CROSS JOIN LATERAL generate_series(1, r.row_length) AS n (seat_no)
ORDER BY s.session_id, r.row_no, n.seat_no;

INSERT INTO concerts (artist, title, venue, city, concert_date, concert_time, duration_min, genre, description, poster_url) VALUES
('Dimash Qudaibergen', 'Grand Solo Concert', 'Astana Arena', 'Astana', CURRENT_DATE + 24, '19:00', 180, 'Pop', 'Dimash Qudaibergen is a Kazakh singer with a range of more than six octaves, known for "SOS d''un terrien en détresse", "Love of Tired Swans" and "Know". Hits in Kazakh, Russian, English and other languages with an orchestra and a show ballet.', '/images/concerts/dimash.jpg'),
('Kairat Nurtas', 'Solo Concert', 'Almaty Arena', 'Almaty', CURRENT_DATE + 17, '20:00', 150, 'Pop', 'Kairat Nurtas is one of the most popular performers on the Kazakh stage, filling arenas across the country. Favourite hits and new songs.', '/images/concerts/kairat-nurtas.jpg'),
('Roza Rymbayeva', 'Golden Hits', 'Palace of the Republic', 'Almaty', CURRENT_DATE + 9, '19:00', 150, 'Estrada', 'People''s Artist of Kazakhstan Roza Rymbayeva is a legend of the Kazakh stage, known for "Lyubov nastala" and "Aliya". An evening of golden hits with a live orchestra.', '/images/concerts/roza-rymbayeva.jpg'),
('A''Studio', 'Solo Concert', 'Halyk Arena', 'Almaty', CURRENT_DATE + 12, '20:00', 120, 'Pop', 'A''Studio is a band that started in Alma-Ata in the late 1980s. Live performances of "Uletayu", "S.O.S.", "Fashion Girl" and other hits from over the years.', '/images/concerts/a-studio.jpg'),
('Scriptonite', 'Solo Concert', 'Barys Arena', 'Astana', CURRENT_DATE + 20, '20:00', 120, 'Hip-hop', 'Scriptonite (Adil Zhalelov) is a rapper from Pavlodar and one of the most influential artists in Russian-language hip-hop. Tracks from the albums "House with Normal Phenomena" and "Uroboros" with a live band.', '/images/concerts/scriptonite.jpg'),
('Imanbek', 'Night Show', 'Barys Arena', 'Astana', CURRENT_DATE + 45, '22:00', 150, 'Electronic', 'Imanbek Zeikenov is a DJ and producer from Aksu who won a Grammy for his remix of SAINt JHN''s "Roses". A night show with electronic music and light effects.', '/images/concerts/imanbek.png'),
('Jah Khalib', 'Solo Concert', 'Halyk Arena', 'Almaty', CURRENT_DATE + 31, '20:00', 120, 'Hip-hop', 'Jah Khalib (Bakhtiyar Mamedov) is an Almaty-based performer and producer behind the hits "Lelya", "Medina" and "Esli che, ya Bakha".', '/images/concerts/jah-khalib.png'),
('MiyaGi & Andy Panda', 'Solo Concert', 'Almaty Arena', 'Almaty', CURRENT_DATE + 38, '20:00', 120, 'Hip-hop', 'A duo from Vladikavkaz behind the hits "I Got Love", "Minimal", "Kosandra" and "Tamada".', '/images/concerts/miyagi-andy-panda.png'),
('Max Korzh', 'Stadium Concert', 'Central Stadium', 'Almaty', CURRENT_DATE + 27, '19:00', 150, 'Pop rock', 'Belarusian performer Max Korzh, known for "Maly povzroslel", "Motylyok" and "Zhit v kaif". His concerts are among the biggest in the post-Soviet space.', '/images/concerts/max-korzh.jpg'),
('Jony', 'Solo Concert', 'Palace of the Republic', 'Almaty', CURRENT_DATE + 14, '19:30', 110, 'Pop', 'Jony (Jahid Huseynli) is the performer behind the hits "Kometa", "Love Your Voice" and "Alleya".', '/images/concerts/jony.jpg'),
('KALEO', 'Way Down We Go Tour', 'Almaty Arena', 'Almaty', CURRENT_DATE + 1, '19:00', 120, 'Rock', 'The Icelandic blues-rock band behind "Way Down We Go" brings its world tour to Almaty.', NULL),
('Dima Gavrilov', 'Dima Gavrilov Thinks', 'Stand-up Club', 'Almaty', CURRENT_DATE + 1, '21:00', 90, 'Stand-up', 'A new stand-up show. 18+.', NULL),
('Italian Retro Hits', 'An Evening of Italian Estrada', 'Kazakh State Philharmonic', 'Almaty', CURRENT_DATE + 3, '19:00', 120, 'Estrada', 'The best-loved Italian songs of the 1970s and 1980s performed live.', NULL),
('Shamshi Kaldayakov', 'Song Evening', 'Kazakh State Philharmonic', 'Almaty', CURRENT_DATE + 4, '15:00', 120, 'Estrada', 'An evening of songs by the great Kazakh composer Shamshi Kaldayakov.', NULL),
('The Four Seasons', 'Vivaldi and Piazzolla', 'Kazakh State Philharmonic', 'Almaty', CURRENT_DATE + 7, '19:00', 100, 'Classical', 'Vivaldi''s Four Seasons side by side with Astor Piazzolla''s Four Seasons of Buenos Aires.', NULL),
('Esine meni algaisyn', 'Evening of Kazakh Kuis', 'Kazakh State Philharmonic', 'Almaty', CURRENT_DATE + 6, '19:00', 110, 'Folk', 'A concert of Kazakh kuis and folk songs with a dombyra orchestra.', NULL),
('Ernar Amandyq', 'Solo Concert', 'Palace of the Republic', 'Almaty', CURRENT_DATE + 8, '20:00', 120, 'Pop', 'A solo concert of the young Kazakh pop singer.', NULL),
('Alibek Dnishev', 'Anniversary Solo Concert', 'Palace of the Republic', 'Almaty', CURRENT_DATE + 6, '19:00', 150, 'Estrada', 'An anniversary concert of one of the most recognisable voices of the Kazakh stage.', NULL),
('Tursynbek Kabatov', 'New Programme', 'Palace of the Republic', 'Almaty', CURRENT_DATE + 14, '16:00', 120, 'Comedy', 'The Kazakh comedian presents his new humour programme.', NULL),
('Abzal Uteshov and Kazybek Kuraiysh', 'Holiday Evening with MuzArt', 'Almaty Arena', 'Almaty', CURRENT_DATE + 15, '20:00', 150, 'Pop', 'A festive evening with Kazakh pop stars and the band MuzArt.', NULL),
('Tynda Music', 'New Year Concert', 'Halyk Arena', 'Almaty', CURRENT_DATE + 27, '19:30', 120, 'Pop', 'A New Year concert with the artists of the Tynda Music label.', NULL),
('Alice in Wonderland', 'Ice Show', 'Halyk Arena', 'Almaty', CURRENT_DATE + 28, '12:00', 90, 'Family show', 'A family ice show based on Lewis Carroll''s fairy tale.', NULL),
('Ne Prosto', 'New Year 2.0', 'Almaty Arena', 'Almaty', CURRENT_DATE + 31, '20:00', 180, 'Show', 'A big New Year party show in Almaty.', NULL),
('Thirty Seconds to Mars', 'A Beautiful Lie vs. This Is War Tour', 'Almaty Arena', 'Almaty', CURRENT_DATE + 182, '19:00', 120, 'Rock', 'Jared Leto''s band plays songs from A Beautiful Lie and This Is War.', NULL),
('Dimash Qudaibergen', 'Stranger Tour', 'Astana Arena', 'Astana', CURRENT_DATE - 150, '19:00', 180, 'Pop', 'Dimash''s world tour stop in his home city.', '/images/concerts/dimash.jpg'),
('Scriptonite', 'Summer Show', 'Almaty Arena', 'Almaty', CURRENT_DATE - 70, '20:00', 120, 'Hip-hop', 'A summer show with a live band.', '/images/concerts/scriptonite.jpg');

INSERT INTO concert_seats (concert_id, zone, seat_number, price, status)
SELECT c.concert_id, z.zone, r.row_no || '-' || n.seat_no, z.price, 'Available'
FROM concerts c
CROSS JOIN (VALUES ('VIP', 3, 12, 40000), ('Fan zone', 4, 16, 20000), ('Tribune', 6, 20, 12000)) AS z (zone, row_count, row_length, price)
CROSS JOIN LATERAL generate_series(1, z.row_count) AS r (row_no)
CROSS JOIN LATERAL generate_series(1, z.row_length) AS n (seat_no)
ORDER BY c.concert_id, z.price DESC, r.row_no, n.seat_no;

INSERT INTO teams (name, city, stadium, logo_url) VALUES
('Kairat', 'Almaty', 'Central Stadium Almaty', '/images/teams/kairat.png'),
('Astana', 'Astana', 'Astana Arena', '/images/teams/astana.png'),
('Tobol', 'Kostanay', 'Central Stadium Kostanay', '/images/teams/tobol.png'),
('Ordabasy', 'Shymkent', 'Kazhymukan Munaitpasov Stadium', '/images/teams/ordabasy.png'),
('Aktobe', 'Aktobe', 'Central Stadium Aktobe', '/images/teams/aktobe.png'),
('Kaisar', 'Kyzylorda', 'Gany Muratbayev Stadium', '/images/teams/kaisar.png'),
('Yelimay', 'Semey', 'Spartak Stadium', '/images/teams/yelimay.png'),
('Kyzylzhar', 'Petropavl', 'Karasai Stadium', '/images/teams/kyzylzhar.png'),
('Zhenis', 'Astana', 'Astana Arena', '/images/teams/zhenis.png'),
('Atyrau', 'Atyrau', 'Munaishy Stadium', '/images/teams/atyrau.png'),
('Okzhetpes', 'Kokshetau', 'Okzhetpes Stadium', '/images/teams/okzhetpes.png'),
('Zhetysu', 'Taldykorgan', 'Zhetysu Stadium', '/images/teams/zhetysu.png');

INSERT INTO matches (home_team_id, away_team_id, tournament, round_name, match_date, match_time, description, poster_url) VALUES
(1, 2, 'Kazakhstan Premier League', 'Round 1', CURRENT_DATE + 4, '19:00', 'Kairat vs Astana. The country''s biggest derby at the Central Stadium in Almaty.', '/images/stadiums/almaty-central.jpg'),
(4, 3, 'Kazakhstan Premier League', 'Round 1', CURRENT_DATE + 4, '16:00', 'Ordabasy vs Tobol. A match in Shymkent at the Kazhymukan Munaitpasov Stadium.', NULL),
(5, 6, 'Kazakhstan Premier League', 'Round 1', CURRENT_DATE + 5, '17:00', 'Aktobe vs Kaisar. A battle for the top half of the table at Aktobe Central Stadium.', '/images/stadiums/aktobe-central.jpg'),
(7, 8, 'Kazakhstan Premier League', 'Round 1', CURRENT_DATE + 5, '15:00', 'Yelimay vs Kyzylzhar. A match at Spartak Stadium in Semey.', '/images/stadiums/semey-spartak.jpg'),
(1, 9, 'Kazakhstan Premier League', 'Round 2', CURRENT_DATE + 11, '19:00', 'Kairat vs Zhenis. An evening match in Almaty.', '/images/stadiums/almaty-central.jpg'),
(2, 4, 'Kazakhstan Premier League', 'Round 2', CURRENT_DATE + 11, '18:00', 'Astana vs Ordabasy at Astana Arena.', '/images/stadiums/astana-arena.jpg'),
(10, 11, 'Kazakhstan Premier League', 'Round 2', CURRENT_DATE + 12, '16:00', 'Atyrau vs Okzhetpes. A match at Munaishy Stadium.', NULL),
(12, 5, 'Kazakhstan Premier League', 'Round 2', CURRENT_DATE + 12, '17:30', 'Zhetysu vs Aktobe. A match in Taldykorgan.', '/images/stadiums/taldykorgan-zhetysu.png'),
(3, 1, 'Kazakhstan Premier League', 'Round 3', CURRENT_DATE + 18, '17:00', 'Tobol vs Kairat at the Central Stadium in Kostanay.', '/images/stadiums/kostanay-central.jpg'),
(1, 7, 'Kazakhstan Premier League', 'Round 4', CURRENT_DATE + 25, '19:00', 'Kairat vs Yelimay at the Central Stadium in Almaty.', '/images/stadiums/almaty-central.jpg'),
(9, 12, 'Kazakhstan Premier League', 'Round 3', CURRENT_DATE + 19, '15:00', 'Zhenis vs Zhetysu at Astana Arena.', '/images/stadiums/astana-arena.jpg'),
(8, 10, 'Kazakhstan Premier League', 'Round 3', CURRENT_DATE + 19, '16:00', 'Kyzylzhar vs Atyrau. A match at Karasai Stadium in Petropavl.', NULL),
(2, 1, 'Kazakhstan Premier League', 'Round 5', CURRENT_DATE + 32, '19:00', 'Astana vs Kairat. The return derby at Astana Arena.', '/images/stadiums/astana-arena.jpg'),
(6, 4, 'Kazakhstan Premier League', 'Round 4', CURRENT_DATE + 26, '17:00', 'Kaisar vs Ordabasy. A southern derby in Kyzylorda.', NULL),
(11, 3, 'Kazakhstan Premier League', 'Round 4', CURRENT_DATE + 26, '16:00', 'Okzhetpes vs Tobol in Kokshetau.', NULL),
(5, 9, 'Kazakhstan Premier League', 'Round 5', CURRENT_DATE + 33, '18:00', 'Aktobe vs Zhenis at Aktobe Central Stadium.', '/images/stadiums/aktobe-central.jpg'),
(12, 7, 'Kazakhstan Premier League', 'Round 5', CURRENT_DATE + 33, '15:00', 'Zhetysu vs Yelimay in Taldykorgan.', '/images/stadiums/taldykorgan-zhetysu.png'),
(4, 1, 'Kazakhstan Premier League', 'Round 6', CURRENT_DATE + 39, '18:00', 'Ordabasy vs Kairat in Shymkent.', NULL),
(10, 2, 'Kazakhstan Premier League', 'Round 6', CURRENT_DATE + 40, '17:00', 'Atyrau vs Astana at Munaishy Stadium.', NULL),
(3, 8, 'Kazakhstan Premier League', 'Round 6', CURRENT_DATE + 40, '16:00', 'Tobol vs Kyzylzhar in Kostanay.', '/images/stadiums/kostanay-central.jpg'),
(1, 4, 'Kazakhstan Premier League', 'Round 30, last season', CURRENT_DATE - 21, '19:00', 'Kairat vs Ordabasy. The final home match of last season.', '/images/stadiums/almaty-central.jpg'),
(2, 1, 'Kazakhstan Premier League', 'Round 27, last season', CURRENT_DATE - 45, '18:00', 'Astana vs Kairat at Astana Arena.', '/images/stadiums/astana-arena.jpg'),
(1, 5, 'Kazakhstan Premier League', 'Round 24, last season', CURRENT_DATE - 80, '19:00', 'Kairat vs Aktobe at the Central Stadium in Almaty.', '/images/stadiums/almaty-central.jpg');

INSERT INTO match_seats (match_id, sector, seat_number, price, status)
SELECT m.match_id, s.sector, r.row_no || '-' || n.seat_no, s.price, 'Available'
FROM matches m
CROSS JOIN (VALUES ('VIP', 3, 10, 8000),
                   ('West', 6, 20, 4000),
                   ('East', 6, 20, 3500),
                   ('North', 5, 16, 2000),
                   ('South', 5, 16, 2000)) AS s (sector, row_count, row_length, price)
CROSS JOIN LATERAL generate_series(1, s.row_count) AS r (row_no)
CROSS JOIN LATERAL generate_series(1, s.row_length) AS n (seat_no)
ORDER BY m.match_id, s.price DESC, r.row_no, n.seat_no;

INSERT INTO bookings (user_id, seat_id, booking_date, status)
SELECT 1, seat_id, NOW() - INTERVAL '3 days', 'Confirmed'
FROM seats
WHERE seat_number = '5-7'
  AND session_id = (SELECT MIN(session_id) FROM sessions WHERE movie_id = 1);

INSERT INTO bookings (user_id, seat_id, booking_date, status)
SELECT 1, s.seat_id, ss.session_date - 3, 'Confirmed'
FROM seats s
JOIN sessions ss ON ss.session_id = s.session_id
WHERE ss.session_date < CURRENT_DATE
  AND (s.seat_number = '6-8' OR (ss.movie_id IN (10, 12, 14) AND s.seat_number = '6-9'));

INSERT INTO bookings (user_id, seat_id, booking_date, status)
SELECT 2 + (seat_id % 2), seat_id, NOW() - INTERVAL '2 days', 'Confirmed'
FROM seats
WHERE (seat_id * 37) % 100 < 18
  AND seat_id NOT IN (SELECT seat_id FROM bookings);

UPDATE seats SET status = 'Booked'
WHERE seat_id IN (SELECT seat_id FROM bookings WHERE status = 'Confirmed');

INSERT INTO payments (booking_id, amount, payment_date, status)
SELECT b.booking_id, s.price, b.booking_date + INTERVAL '1 minute', 'Paid'
FROM bookings b
JOIN seats s ON s.seat_id = b.seat_id;

INSERT INTO concert_bookings (user_id, seat_id, booking_date, status)
SELECT 1, cs.seat_id, c.concert_date - 20, 'Confirmed'
FROM concert_seats cs
JOIN concerts c ON c.concert_id = cs.concert_id
WHERE c.concert_date < CURRENT_DATE
  AND ((c.artist = 'Dimash Qudaibergen' AND cs.zone = 'VIP' AND cs.seat_number IN ('1-5', '1-6'))
    OR (c.artist = 'Scriptonite' AND cs.zone = 'Fan zone' AND cs.seat_number = '2-3'));

INSERT INTO concert_bookings (user_id, seat_id, booking_date, status)
SELECT 2 + (seat_id % 2), seat_id, NOW() - INTERVAL '2 days', 'Confirmed'
FROM concert_seats
WHERE (seat_id * 41) % 100 < 22
  AND seat_id NOT IN (SELECT seat_id FROM concert_bookings);

UPDATE concert_seats SET status = 'Booked'
WHERE seat_id IN (SELECT seat_id FROM concert_bookings WHERE status = 'Confirmed');

INSERT INTO concert_payments (booking_id, amount, payment_date, status)
SELECT b.booking_id, s.price, b.booking_date + INTERVAL '1 minute', 'Paid'
FROM concert_bookings b
JOIN concert_seats s ON s.seat_id = b.seat_id;

INSERT INTO match_bookings (user_id, seat_id, booking_date, status)
SELECT 1, ms.seat_id, m.match_date - 5, 'Confirmed'
FROM match_seats ms
JOIN matches m ON m.match_id = ms.match_id
WHERE m.match_date < CURRENT_DATE
  AND ms.sector = 'West' AND ms.seat_number = '2-10';

INSERT INTO match_bookings (user_id, seat_id, booking_date, status)
SELECT 2 + (seat_id % 2), seat_id, NOW() - INTERVAL '2 days', 'Confirmed'
FROM match_seats
WHERE ((seat_id * 43) % 100 < 20
   OR (match_id = 1 AND sector = 'North'))
  AND seat_id NOT IN (SELECT seat_id FROM match_bookings);

UPDATE match_seats SET status = 'Booked'
WHERE seat_id IN (SELECT seat_id FROM match_bookings WHERE status = 'Confirmed');

INSERT INTO match_payments (booking_id, amount, payment_date, status)
SELECT b.booking_id, s.price, b.booking_date + INTERVAL '1 minute', 'Paid'
FROM match_bookings b
JOIN match_seats s ON s.seat_id = b.seat_id;

INSERT INTO reviews (user_id, event_type, event_id, rating, comment, created_at, updated_at) VALUES
(1, 'movie', 4, 5, 'Nolan surprised me again: the scale, the sound and Matt Damon as Odysseus. Only worth seeing on a big screen.', NOW() - INTERVAL '20 days', NOW() - INTERVAL '20 days'),
(2, 'movie', 4, 4, 'Beautiful, but almost three hours long. You get tired by the end.', NOW() - INTERVAL '18 days', NOW() - INTERVAL '18 days'),
(3, 'movie', 4, 5, NULL, NOW() - INTERVAL '15 days', NOW() - INTERVAL '15 days'),
(1, 'movie', 5, 4, 'A good reboot of Peter''s story, Sadie Sink fits in really well.', NOW() - INTERVAL '30 days', NOW() - INTERVAL '30 days'),
(2, 'movie', 5, 5, 'The best Spider-Man since No Way Home.', NOW() - INTERVAL '25 days', NOW() - INTERVAL '25 days'),
(3, 'movie', 6, 5, 'We went as a family and the kids loved it.', NOW() - INTERVAL '40 days', NOW() - INTERVAL '40 days'),
(1, 'movie', 6, 4, NULL, NOW() - INTERVAL '38 days', NOW() - INTERVAL '38 days'),
(2, 'movie', 7, 3, 'Not bad, but the plot is too simple.', NOW() - INTERVAL '35 days', NOW() - INTERVAL '35 days'),
(3, 'movie', 8, 4, 'Bright and funny, especially Bowser Jr.', NOW() - INTERVAL '60 days', NOW() - INTERVAL '60 days'),
(1, 'movie', 9, 5, 'The best sci-fi of the year. Rocky is my favourite character.', NOW() - INTERVAL '70 days', NOW() - INTERVAL '70 days'),
(2, 'movie', 9, 5, NULL, NOW() - INTERVAL '65 days', NOW() - INTERVAL '65 days'),
(3, 'movie', 10, 4, 'The music and dancing gave me goosebumps. The story is shallow in places.', NOW() - INTERVAL '55 days', NOW() - INTERVAL '55 days'),
(1, 'movie', 11, 3, 'Grogu is cute, but the film feels like a long TV episode.', NOW() - INTERVAL '50 days', NOW() - INTERVAL '50 days'),
(2, 'movie', 12, 4, 'Meryl Streep is brilliant as always.', NOW() - INTERVAL '45 days', NOW() - INTERVAL '45 days'),
(3, 'movie', 13, 3, 'Great for kids, a one-time watch for adults.', NOW() - INTERVAL '33 days', NOW() - INTERVAL '33 days'),
(1, 'movie', 14, 4, NULL, NOW() - INTERVAL '28 days', NOW() - INTERVAL '28 days'),
(2, 'movie', 15, 4, 'The fights are staged really well, fans of the game will love it.', NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days'),
(3, 'movie', 15, 3, 'Fun, but there is hardly any plot.', NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days'),
(1, 'concert', 1, 5, 'I was at Dimash''s last concert and it was incredible. Buying tickets again!', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days'),
(2, 'concert', 5, 4, 'Scriptonite with a live band sounds even better than on the records.', NOW() - INTERVAL '4 days', NOW() - INTERVAL '4 days'),
(3, 'concert', 3, 5, NULL, NOW() - INTERVAL '3 days', NOW() - INTERVAL '3 days'),
(2, 'match', 1, 5, 'The derby is always on fire, and the atmosphere at the Central is the best in the league.', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days');

INSERT INTO favourites (user_id, event_type, event_id, created_at) VALUES
(1, 'movie', 9, NOW() - INTERVAL '6 days'),
(1, 'movie', 22, NOW() - INTERVAL '2 days'),
(1, 'concert', 1, NOW() - INTERVAL '4 days');
