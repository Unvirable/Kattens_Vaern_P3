package com.kattensvaern.customExceptions;

public class NewsCrudException extends RuntimeException {

    public NewsCrudException(String message) {
        super(message);
    }

    public NewsCrudException(String message, Throwable cause) {
        super(message, cause);
    }

}
