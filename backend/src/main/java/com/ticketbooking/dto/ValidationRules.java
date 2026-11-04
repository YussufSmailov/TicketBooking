package com.ticketbooking.dto;

public final class ValidationRules {

    public static final String EMAIL = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";
    public static final String PHONE = "^\\+?[0-9]{10,15}$";
    public static final String NAME = "^[\\p{L} \\-]+$";
    public static final String PASSWORD = "^(?=.*[A-Za-zА-Яа-яЁё])(?=.*[0-9]).+$";
    public static final String POSTER_URL = "^((https?://|/)\\S+)?$";
    public static final String AGE_RATING = "^(0|6|12|14|16|18|21)\\+$";

    public static final String EMAIL_MESSAGE = "Enter an email like name@example.com";
    public static final String PHONE_MESSAGE = "Phone: 10 to 15 digits, may start with +";
    public static final String NAME_MESSAGE = "Name may contain only letters, spaces and hyphens";
    public static final String POSTER_URL_MESSAGE = "Poster link: http://, https:// or a site path, e.g. /images/movies/poster.jpg";
    public static final String PASSWORD_MESSAGE = "Password must contain letters and digits";
    public static final String NAME_SIZE_MESSAGE = "Name must be 2 to 100 characters";

    private ValidationRules() {
    }
}
