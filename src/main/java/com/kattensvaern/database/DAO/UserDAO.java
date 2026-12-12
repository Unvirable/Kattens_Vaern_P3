package com.kattensvaern.database.DAO;
import com.kattensvaern.customExceptions.UserException;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.*;
import java.time.LocalDate;

import com.kattensvaern.database.models.UserProfile;

@Repository
public class UserDAO {

    private final DataSource dataSource;

    public UserDAO(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public UserCredentials findByEmail(String email) {

        String sql = """
            SELECT u.user_id, u.user_type,
                   u.password_hash, u.enabled, ui.email
            FROM users u
            JOIN userInfo ui ON u.user_id = ui.user_id
            WHERE LOWER(ui.email) = LOWER(?)
            """;

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, email);

            try (ResultSet rs = stmt.executeQuery()) {

                if (rs.next()) {
                    return new UserCredentials(
                        rs.getInt("user_id"),
                        rs.getString("email"),
                        rs.getString("password_hash"),
                        rs.getString("user_type"),
                        rs.getBoolean("enabled")
                    );
                }
            }

        } catch (SQLException e) {
            throw new UserException("Failed to load user.", e);
        }

        return null;
    }

    public UserProfile findProfileByEmail(String email) {

        String sql = """
            SELECT
                u.user_id,
                ui.name,
                ui.email,
                ui.phonenumber,
                ui.birthday,
                ui.address,
                COALESCE(m.is_member, FALSE) AS is_member,
                m.membership_number
            FROM users u
            JOIN userInfo ui ON u.user_id = ui.user_id
            LEFT JOIN membership m ON u.user_id = m.user_id
            WHERE LOWER(ui.email) = LOWER(?)
            """;

        try (Connection conn = dataSource.getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, email);

            try (ResultSet rs = stmt.executeQuery()) {

                if (rs.next()) {
                    return new UserProfile(
                        rs.getInt("user_id"),
                        rs.getString("name"),
                        rs.getString("email"),
                        rs.getString("phonenumber"),
                        rs.getObject("birthday", LocalDate.class),
                        rs.getString("address"),
                        rs.getBoolean("is_member"),
                        rs.getString("membership_number")
                    );
                }
            }

        } catch (SQLException e) {
            throw new UserException("Failed to load user profile.", e);
        }

        return null;
    }


    public void createUser(
            String name,
            String email,
            String phoneNumber,
            LocalDate birthday,
            String address,
            String passwordHash
    ) {

        String userSql = """
        INSERT INTO users (password_hash)
        VALUES (?)
        """;

        String userInfoSql = """
        INSERT INTO userInfo
        (user_id, name, email, phonenumber, birthday, address)
        VALUES (?, ?, ?, ?, ?, ?)
        """;

        try (Connection conn = dataSource.getConnection()) {

            conn.setAutoCommit(false);

            try {
                int userId;

                // Create user account
                try (PreparedStatement stmt = conn.prepareStatement(
                        userSql, Statement.RETURN_GENERATED_KEYS)) {

                    stmt.setString(1, passwordHash);
                    stmt.executeUpdate();

                    try (ResultSet keys = stmt.getGeneratedKeys()) {
                        if (keys.next()) {
                            userId = keys.getInt(1);
                        } else {
                            throw new SQLException("Could not retrieve user ID");
                        }
                    }
                }

                // Create user profile
                try (PreparedStatement stmt = conn.prepareStatement(userInfoSql)) {

                    stmt.setInt(1, userId);
                    stmt.setString(2, name);
                    stmt.setString(3, email);
                    stmt.setString(4, phoneNumber);
                    stmt.setDate(5, Date.valueOf(birthday));
                    stmt.setString(6, address);

                    stmt.executeUpdate();
                }

                conn.commit();

                System.out.println("USER CREATED SUCCESSFULLY!");
                System.out.println("New user ID: " + userId);

            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }

        } catch (SQLException e) {
            throw new UserException("Failed to create user.", e);
        }
    }

    public record UserCredentials(
        int id,
        String email,
        String passwordHash,
        String role,
        boolean enabled
    ) {}
}
