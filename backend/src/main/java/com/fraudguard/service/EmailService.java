package com.fraudguard.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    public void sendCredentials(
            String to,
            String password
    ) {

        SimpleMailMessage message =
                new SimpleMailMessage();

        message.setTo(to);

        message.setSubject(
                "FraudGuard Operator Account"
        );

        message.setText(
                "Welcome to FraudGuard\n\n" +
                        "Password: " + password
        );

        mailSender.send(message);
    }
}