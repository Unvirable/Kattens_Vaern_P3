
package com.kattensvaern.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http)
            throws Exception {

        http
                .authorizeHttpRequests(auth -> auth
                // Admin only: must come before the public rules below,
                // otherwise "/html/**" and "/api/news" would let everyone in
                .requestMatchers("/api/admin/**", "/html/adminPanel.html").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/cats", "/api/news").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/api/cats/**", "/api/news/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/cats/**", "/api/news/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.GET, "/api/news", "/api/news/**").permitAll()
                // Only logged-in users can access their profile, protected API
                .requestMatchers("/api/profile").authenticated()
                // require login for cats, protected API
                .requestMatchers("/api/mycats", "/api/mycats/**").authenticated()
                .requestMatchers("/api/createAppointment", "/api/getTimeslotsForCat").authenticated()
                // protected HTML pages
                .requestMatchers(
                    "/html/profilePage.html",
                    "/html/myCatPage.html",
                    "/html/appointmentBooking.html"
                ).authenticated()

                // Public pages and API endpoints
                .requestMatchers(
                    "/error",
                    "/signup",
                    "/api/test-controller",
                    "/api/getCats",
                    "/api/getAvailableCats",
                    "/api/getUnavailableCats",
                    "/api/getCatImage",
                    "/api/findCatById",
                    "/api/news",
                    "/api/hello",
                    "/api/csrf",
                    "/api/auth/status",
                    "/html/**",
                    "/css/**",
                    "/js/**",
                    "/favicon.ico",
                        "/NiceImages/**",
                    "/api/getAppointments"
                ).permitAll()
                // All other requests require authentication
                .anyRequest().authenticated()
            )
            .formLogin(form -> form
                .loginPage("/html/loginPage.html")
                .loginProcessingUrl("/login")
                .defaultSuccessUrl("/html/newsPage.html", true)
                .failureUrl("/html/loginPage.html?error")
                .permitAll()
            )
            .logout(logout -> logout
                .logoutUrl("/logout")
                .logoutSuccessUrl("/html/newsPage.html")
                .permitAll()
            );



        return http.build();
    }
}
