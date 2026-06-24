package com.fraudguard.service;

import com.fraudguard.model.User;
import com.fraudguard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {
    private final EmailService emailService;
    private final UserRepository repo;

    public User register(String email, String password, String role) {

        User u = new User();

        u.setEmail(email);

        u.setPassword(password);

        // 🔥 ROLE
        if (role == null || role.isEmpty()) {
            role = "OPERATOR";
        }

        u.setRole(role);

        u.setEnabled(true);

        return repo.save(u);
    }

    public User login(String email, String password) {

        User u = repo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 🔥 compte désactivé
        if (!u.isEnabled()) {
            throw new RuntimeException("Account disabled");
        }

        // 🔥 mauvais mot de passe
        if (!u.getPassword().equals(password)) {
            throw new RuntimeException("Wrong password");
        }

        return u;
    }

    public List<User> getAllUsers() {

        return repo.findByRole("OPERATOR");
    }

    public User createOperator(String email){

        String generatedPassword =
                generatePassword();

        User u = new User();


        u.setEmail(email);

        u.setPassword(generatedPassword);

        u.setRole("OPERATOR");

        u.setEnabled(true);

        repo.save(u);

        try {

            emailService.sendCredentials(
                    email,
                    generatedPassword
            );

        } catch (Exception e) {

            e.printStackTrace();
        }

        return u;
    }

    public void disableUser(Long id) {

        User u = repo.findById(id).orElseThrow();

        u.setEnabled(false);

        repo.save(u);
    }

    public void enableUser(Long id) {

        User u = repo.findById(id).orElseThrow();

        u.setEnabled(true);

        repo.save(u);
    }

    public void deleteUser(Long id) {
        repo.deleteById(id);
    }
    private String generatePassword() {

        return "FG" +
                (int)(Math.random() * 100000);
    }
}