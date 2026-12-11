package com.kattensvaern.customExceptions;

public class CatCrudException extends RuntimeException{


    public CatCrudException(String message) {
        super(message);
    }

    public CatCrudException(String message, Throwable cause) {
        super(message, cause);
    }

}


