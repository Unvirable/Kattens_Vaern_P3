package com.kattensvaern.database.models;

import com.kattensvaern.database.models.enums.Shelter;

import java.time.LocalDateTime;

public class Appointment {
    private int appointmentId;
    private int userId;
    private int catId;
    private LocalDateTime appointmentTime;

    // Filled in when the appointment is loaded with cat and user names (admin panel)
    private String userName;
    private String catName;
    private String location;


    public Appointment(int userId, int catId,  LocalDateTime appointmentTime ){
        this.userId = userId;
        this.catId = catId;
        this.appointmentTime = appointmentTime;
    }
    public Appointment(int userId, int catId,  LocalDateTime appointmentTime, int appointmentId){
        this(userId, catId, appointmentTime);
        this.appointmentId = appointmentId;
    }
    public Appointment(int userId, int catId,  LocalDateTime appointmentTime, int appointmentId,
                       String userName, String catName, String location){
        this(userId, catId, appointmentTime, appointmentId);
        this.userName = userName;
        this.catName = catName;
        this.location = location;
    }

    public int getAppointmentId(){return appointmentId;}
    public int getUserId(){return userId;}
    public int getCatId() {return catId;}
    public LocalDateTime getAppointmentTime() {return appointmentTime;}
    public String getUserName() {return userName;}
    public String getCatName() {return catName;}
    public String getLocation() {return location;}
}
