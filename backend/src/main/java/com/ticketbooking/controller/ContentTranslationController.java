package com.ticketbooking.controller;

import com.ticketbooking.service.ContentTranslations;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class ContentTranslationController {

    @GetMapping("/api/translations")
    public Map<String, ContentTranslations.Translation> translations() {
        return ContentTranslations.all();
    }
}
