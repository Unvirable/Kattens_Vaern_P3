package com.kattensvaern.database.models;

import com.kattensvaern.database.models.enums.Shelter;

import java.time.LocalDateTime;

public record UsersAppointments(
        int appointmentId,
        int catId,
        String catName,
        String Location,
        LocalDateTime appointmentTime){}
