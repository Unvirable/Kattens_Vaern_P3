package com.kattensvaern.service;

import com.kattensvaern.controller.AppointmentsController;
import com.kattensvaern.database.DAO.AppointmentsDAO;
import com.kattensvaern.database.DAO.UserDAO;
import com.kattensvaern.database.models.Appointment;
import com.kattensvaern.database.models.UsersAppointments;
import com.kattensvaern.database.models.enums.Timeslots;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import com.kattensvaern.database.DAO.CatDAO;

@Service
public class AppointmentsService {
    private static final int minDaysBeforeApp = 1;
    private static final int maxDaysBeforeApp = 14;
    private final AppointmentsDAO appointmentsDAO;
    private final CatDAO catDAO;
    private final UserDAO userDAO;
    public AppointmentsService(AppointmentsDAO appointmentsDAO, CatDAO catDAO, UserDAO userDAO) {
        this.appointmentsDAO = appointmentsDAO;
        this.catDAO = catDAO;
        this.userDAO = userDAO;
    }

    private void validateCatExists(int catId) {

        if (catId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldigt kat-id"
            );
        }

        if (catDAO.findCatById(catId) == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Katten blev ikke fundet"
            );
        }
    }


    public boolean isDateBookable(LocalDate date){
        LocalDate today = LocalDate.now();
        boolean isWeekdayValid = date.getDayOfWeek() != DayOfWeek.SATURDAY && date.getDayOfWeek() != DayOfWeek.SUNDAY;
        boolean isDateValid = !date.isBefore(today.plusDays(minDaysBeforeApp)) && !date.isAfter(today.plusDays(maxDaysBeforeApp));

        return isWeekdayValid && isDateValid;
    }

    public List<Timeslots> getAvailableTimeslots(int catId, LocalDate date){

        validateCatExists(catId);

        if (date == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldig dato"
            );
        }

        if(!isDateBookable(date) || appointmentsDAO.isCatBooked(catId, date)){
            return List.of();
        }
        return List.of(Timeslots.values());
    }

    public void bookAppointments(int userId, int catId, LocalDate date, Timeslots timeslot){

        if (date == null || timeslot == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldig dato eller tidspunkt"
            );
        }

        validateCatExists(catId);

        if (!isDateBookable(date)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Der kan ikke bookes på den valgte dato"
            );
        }
        if (appointmentsDAO.isCatBooked(catId, date)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Den valgte kat er allerede booket den dag."
            );
        }
        appointmentsDAO.createAppointment(userId, catId, timeslot.atDate(date));

    }

    public List<Appointment> getAllAppointments(){return appointmentsDAO.getAllAppointments();}

    public List<UsersAppointments> getUserAppointments(int userId){
        return appointmentsDAO.getUserAppointments(userId);
    }
    
    private void validateUserExists(int userId) {

        if (userId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldigt bruger-id"
            );
        }

        if (userDAO.findProfileById(userId) == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Brugeren blev ikke fundet"
            );
        }
    }

    // Admin can book any weekday from today and forward (no 14 day limit)
    private void validateAdminDate(LocalDate date, Timeslots timeslot) {

        if (date == null || timeslot == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldig dato eller tidspunkt"
            );
        }

        if (date.isBefore(LocalDate.now()) ||
                date.getDayOfWeek() == DayOfWeek.SATURDAY ||
                date.getDayOfWeek() == DayOfWeek.SUNDAY) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Datoen skal være en hverdag, i dag eller senere"
            );
        }
    }

    public List<Appointment> getAllAppointmentsWithNames() {
        return appointmentsDAO.getAllAppointmentsWithNames();
    }

    public Appointment findAppointmentById(int appointmentId) {

        if (appointmentId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Ugyldigt aftale-id"
            );
        }

        Appointment appointment = appointmentsDAO.findAppointmentById(appointmentId);

        if (appointment == null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Aftalen blev ikke fundet"
            );
        }

        return appointment;
    }

    public void adminCreateAppointment(int userId, int catId, LocalDate date, Timeslots timeslot) {

        validateAdminDate(date, timeslot);
        validateUserExists(userId);
        validateCatExists(catId);

        if (appointmentsDAO.isCatBooked(catId, date)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Den valgte kat er allerede booket den dag."
            );
        }

        appointmentsDAO.createAppointment(userId, catId, timeslot.atDate(date));
    }

    // Only date and time can be changed, user and cat stay the same.
    // Double bookings are stopped by the database's unique index (handled as 409)
    public void adminUpdateAppointment(int appointmentId, LocalDate date, Timeslots timeslot) {

        findAppointmentById(appointmentId);

        validateAdminDate(date, timeslot);

        appointmentsDAO.updateAppointmentTime(appointmentId, timeslot.atDate(date));
    }

    public void deleteAppointment(int appointmentId) {

        findAppointmentById(appointmentId);

        appointmentsDAO.deleteAppointment(appointmentId);
    }
}
