package in.pavi.serviceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import in.pavi.service.IEmailService;

@Service
public class EmailServiceImple implements IEmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String senderEmail;

    @Override
    public void sendActivationEmail(String email, String activationLink) {

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(senderEmail);
        message.setTo(email);
        message.setSubject("SmartCity Pulse - Activate Your Account");

        message.setText(
                "Welcome to SmartCity Pulse!\n\n" +
                "Your account has been created successfully.\n\n" +
                "Click the link below to activate your account and create your password:\n\n" +
                activationLink +
                "\n\nThis link is valid for 24 hours.\n\n" +
                "If you did not expect this email, please contact the administrator."
        );

        mailSender.send(message);
    }
}