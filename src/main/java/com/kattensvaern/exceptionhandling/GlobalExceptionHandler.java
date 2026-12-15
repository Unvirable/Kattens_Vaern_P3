package com.kattensvaern.exceptionhandling;

import com.kattensvaern.customExceptions.AppointmentException;
import com.kattensvaern.customExceptions.CatCrudException;
import com.kattensvaern.customExceptions.NewsCrudException;

import com.kattensvaern.customExceptions.UserException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;
import java.time.format.DateTimeParseException;
import java.sql.SQLException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger logger =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(CatCrudException.class)
    public ResponseEntity<String> handleCatException(CatCrudException e) {
        logger.error("Cat operation failed", e);

        // 23503 = foreign key violation, e.g. deleting a cat that has an adoption record
        if (e.getCause() instanceof SQLException sqlException
                && "23503".equals(sqlException.getSQLState())) {

            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body("Katten kan ikke slettes, fordi den er adopteret.");
        }

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("En fejl er opstået. Handlingen blev ikke udført på katten.");
    }

    @ExceptionHandler(NewsCrudException.class)
    public ResponseEntity<String> handleNewsException(NewsCrudException e) {
        logger.error("News operation failed", e);

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("En fejl er opstået. Handlingen blev ikke udført på nyheden.");
    }

    @ExceptionHandler(AppointmentException.class)
    public ResponseEntity<String> handleAppointmentException(AppointmentException e) {
        logger.error("Appointment operation failed", e);

        if (e.getCause() instanceof SQLException sqlException
                && "23505".equals(sqlException.getSQLState())) {

            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body("Katten er allerede booket i dag.");
        }

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("En fejl er opstået. Handlingen blev ikke udført på bookingen.");
    }

    @ExceptionHandler(UserException.class)
    public ResponseEntity<String> handleUserException(UserException e) {
        logger.error("User operation failed", e);

        if (e.getCause() instanceof SQLException sqlException) {

            // 23505 = unique violation (e-mail or phone number already used)
            if ("23505".equals(sqlException.getSQLState())) {
                return ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .body("E-mail eller telefonnummer er allerede i brug.");
            }

            // 23503 = foreign key violation (user has adopted cats)
            if ("23503".equals(sqlException.getSQLState())) {
                return ResponseEntity
                        .status(HttpStatus.CONFLICT)
                        .body("Brugeren kan ikke slettes, fordi brugeren har adopteret en kat.");
            }
        }

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("En fejl er opstået. Handlingen blev ikke udført på brugeren.");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<String> handleGeneralException(Exception e) {
        logger.error("Unexpected error occurred", e);

        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("En fejl er opstået!");
    }


    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<String> handleResponseStatusException(
            ResponseStatusException e) {

        return ResponseEntity
                .status(e.getStatusCode())
                .body(e.getReason());
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<String> handleMissingParameter(
            MissingServletRequestParameterException e) {
        return ResponseEntity.badRequest()
                .body("Missing required parameter: " + e.getParameterName());
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<String> handleInvalidParameter(
            MethodArgumentTypeMismatchException e) {
        return ResponseEntity.badRequest()
                .body("Invalid parameter: " + e.getName());
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<String> handleInvalidRequestBody(
            HttpMessageNotReadableException e) {
        return ResponseEntity.badRequest()
                .body("Invalid request data or date format");
    }
}