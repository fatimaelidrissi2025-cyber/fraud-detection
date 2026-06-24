package com.fraudguard.controller;

import com.fraudguard.model.User;
import com.fraudguard.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin
public class AuthController {

    private final UserService service;

    @PostMapping("/register")
    public User register(@RequestBody User u) {

        return service.register(
                u.getEmail(),
                u.getPassword(),
                u.getRole()
        );
    }
    @PostMapping("/login")
    public User login(@RequestBody User u) {
        return service.login(u.getEmail(), u.getPassword());

    }

    @GetMapping("/users")
    public List<User> getUsers() {
        return service.getAllUsers();
    }

    @PostMapping("/register-admin")
    public User registerAdmin(@RequestBody User u) {

        return service.createOperator(
                u.getEmail()
        );
    }

    @PutMapping("/users/{id}/disable")
    public void disable(@PathVariable Long id) {
        service.disableUser(id);
    }

    @PutMapping("/users/{id}/enable")
    public void enable(@PathVariable Long id) {
        service.enableUser(id);
    }

    @DeleteMapping("/users/{id}")
    public void delete(@PathVariable Long id) {
        service.deleteUser(id);
    }
}