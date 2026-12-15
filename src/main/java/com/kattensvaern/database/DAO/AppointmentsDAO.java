package com.kattensvaern.database.DAO;
import com.kattensvaern.customExceptions.AppointmentException;
import com.kattensvaern.controller.AppointmentsController;
import com.kattensvaern.database.models.Appointment;
import com.kattensvaern.database.models.UsersAppointments;
import com.kattensvaern.database.models.enums.Shelter;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;



@Repository
public class AppointmentsDAO {
    private final DataSource dataSource;
    public AppointmentsDAO(DataSource datasource){
        this.dataSource = datasource;
    }

    public void createAppointment(int userId, int catId, LocalDateTime appointmentTime){
        String sql = "INSERT INTO adoptionAppointments (user_id, cat_id, appointment_time)" +
                " VALUES (?,?,?)";

        try(Connection connection = dataSource.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)){
            statement.setInt(1, userId);
            statement.setInt(2, catId);
            statement.setTimestamp(3, Timestamp.valueOf(appointmentTime));

            statement.executeUpdate();

        } catch (SQLException e){
            if("23505".equals(e.getSQLState())){
                throw new AppointmentException("Katten er allerede booket i dag", e);
            }
            throw new AppointmentException("Failed to create appointment.", e);
        }
    }

    public boolean isCatBooked(int catId, LocalDate date){

        String sql = "SELECT EXISTS (SELECT 1 FROM adoptionAppointments WHERE cat_id = ? AND appointment_time::date = ?)";

        try(Connection connection = dataSource.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)){

            statement.setInt(1,catId);
            statement.setDate(2,Date.valueOf(date));

            try(ResultSet rs = statement.executeQuery()){
                rs.next();
                return rs.getBoolean(1);
            }

        } catch (SQLException e) {
            throw new AppointmentException("Failed to check if cat is booked.", e);
        }
    }

    public List<Appointment> getAllAppointments(){
        List<Appointment> appointments = new ArrayList<>();

        String sql = "SELECT user_id, cat_id, appointment_time FROM adoptionAppointments";

        try(Connection connection = dataSource.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql);
            ResultSet resultSet = statement.executeQuery()){
            while(resultSet.next()){
                appointments.add(new Appointment(
                        resultSet.getInt("user_id"),
                        resultSet.getInt("cat_id"),
                        resultSet.getTimestamp("appointment_time").toLocalDateTime()
                ));

            }
        } catch (SQLException e) {
            throw new AppointmentException("Failed to fetch all appointments.", e);
        }
        return appointments;
    }

    public List<UsersAppointments> getUserAppointments(int userId){
        List<UsersAppointments> appointments = new ArrayList<>();

        String sql = "SELECT a.appointment_id, a.cat_id, a.appointment_time, c.name, c.located_in " +
                "FROM adoptionAppointments a JOIN cats c ON c.cat_id = a.cat_id " +
                "WHERE a.user_id = ? ORDER BY a.appointment_time";

        try(Connection connection = dataSource.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)){

            statement.setInt(1, userId);

            try(ResultSet resultSet = statement.executeQuery()){
                while(resultSet.next()){
                    appointments.add(new UsersAppointments(
                            resultSet.getInt("appointment_id"),
                            resultSet.getInt("cat_id"),
                            resultSet.getString("name"),
                            Shelter.valueOf(resultSet.getString("located_in")).getLabel(),
                            resultSet.getTimestamp("appointment_time").toLocalDateTime()
                    ));
                }
            }
        } catch (SQLException e) {
            throw new AppointmentException("Failed to fetch user appointments.", e);
        }
        return appointments;

    }

    public List<Appointment> getAllAppointmentsWithNames(){
        List<Appointment> appointments = new ArrayList<>();

        String sql = "SELECT a.appointment_id, a.user_id, a.cat_id, a.appointment_time, " +
                "ui.name AS user_name, c.name AS cat_name, c.located_in " +
                "FROM adoptionAppointments a JOIN cats c ON c.cat_id = a.cat_id " +
                "JOIN userInfo ui ON ui.user_id = a.user_id ORDER BY a.appointment_time";

        try(Connection connection = dataSource.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql);
            ResultSet resultSet = statement.executeQuery()){
            while(resultSet.next()){
                appointments.add(new Appointment(
                        resultSet.getInt("user_id"),
                        resultSet.getInt("cat_id"),
                        resultSet.getTimestamp("appointment_time").toLocalDateTime(),
                        resultSet.getInt("appointment_id"),
                        resultSet.getString("user_name"),
                        resultSet.getString("cat_name"),
                        Shelter.valueOf(resultSet.getString("located_in")).getLabel()
                ));
            }
        } catch (SQLException e) {
            throw new AppointmentException("Failed to fetch all appointments with names.", e);
        }
        return appointments;
    }

    public Appointment findAppointmentById(int appointmentId){
        String sql = "SELECT a.appointment_id, a.user_id, a.cat_id, a.appointment_time, " +
                "ui.name AS user_name, c.name AS cat_name, c.located_in " +
                "FROM adoptionAppointments a JOIN cats c ON c.cat_id = a.cat_id " +
                "JOIN userInfo ui ON ui.user_id = a.user_id WHERE a.appointment_id = ?";

        try(Connection connection = dataSource.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)){

            statement.setInt(1, appointmentId);

            try(ResultSet resultSet = statement.executeQuery()){
                if(resultSet.next()){
                    return new Appointment(
                            resultSet.getInt("user_id"),
                            resultSet.getInt("cat_id"),
                            resultSet.getTimestamp("appointment_time").toLocalDateTime(),
                            resultSet.getInt("appointment_id"),
                            resultSet.getString("user_name"),
                            resultSet.getString("cat_name"),
                            Shelter.valueOf(resultSet.getString("located_in")).getLabel()
                    );
                }
            }
        } catch (SQLException e) {
            throw new AppointmentException("Failed to find appointment by ID.", e);
        }
        return null;
    }

    public void updateAppointmentTime(int appointmentId, LocalDateTime appointmentTime){
        String sql = "UPDATE adoptionAppointments SET appointment_time = ? WHERE appointment_id = ?";

        try(Connection connection = dataSource.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)){

            statement.setTimestamp(1, Timestamp.valueOf(appointmentTime));
            statement.setInt(2, appointmentId);

            statement.executeUpdate();

        } catch (SQLException e){
            if("23505".equals(e.getSQLState())){
                throw new AppointmentException("Katten er allerede booket den dag", e);
            }
            throw new AppointmentException("Failed to update appointment.", e);
        }
    }

    public void deleteAppointment(int appointmentId){
        String sql = "DELETE FROM adoptionAppointments WHERE appointment_id = ?";

        try(Connection connection = dataSource.getConnection();
            PreparedStatement statement = connection.prepareStatement(sql)){

            statement.setInt(1, appointmentId);
            statement.executeUpdate();

        } catch (SQLException e){
            throw new AppointmentException("Failed to delete appointment.", e);
        }
    }
}