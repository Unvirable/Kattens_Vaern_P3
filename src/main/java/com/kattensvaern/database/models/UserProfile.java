
package com.kattensvaern.database.models;

import org.springframework.cglib.core.Local;

import java.time.LocalDate;
import java.time.Period;

public class UserProfile {

    private int id;
    private String name;
    private String email;
    private String phone;
    private LocalDate birthday;
    private String address;
    private boolean member;
    private String membershipNumber;

    public UserProfile(int id, String name, String email,
                       String phone, LocalDate birthday, String address,
                       boolean member, String membershipNumber) {

        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.birthday = birthday;
        this.address = address;
        this.member = member;
        this.membershipNumber = membershipNumber;
    }

    public int getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }

    public LocalDate getBirthday() {
        return birthday;
    }

    public int getAge(){
        return Period.between(birthday, LocalDate.now()).getYears();
    }

    public String getAddress() {
        return address;
    }

    public boolean isMember() {
        return member;
    }

    public String getMembershipNumber() {
        return membershipNumber;
    }
}
