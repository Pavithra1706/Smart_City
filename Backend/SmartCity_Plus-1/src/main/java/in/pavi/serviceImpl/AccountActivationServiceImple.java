package in.pavi.serviceImpl;

import java.time.LocalDateTime;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import in.pavi.entity.AccountActivationToken;
import in.pavi.entity.Users;
import in.pavi.exception.UserException;
import in.pavi.repo.AccountActivationTokenRepo;
import in.pavi.repo.UserRepo;
import in.pavi.service.IAccountActivationService;
import in.pavi.service.IEmailService;

@Service
public class AccountActivationServiceImple implements IAccountActivationService {

    @Autowired
    private AccountActivationTokenRepo tokenRepo;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private IEmailService emailService;

    @Value("${app.activation.url}")
    private String activationUrl;

    @Transactional
    @Override
    public void activateAccount(String token, String password) {

        AccountActivationToken activationToken = tokenRepo.findByToken(token)
                .orElseThrow(() -> new UserException(
                        "Invalid activation token", HttpStatus.BAD_REQUEST));

        if (activationToken.isUsed()) {
            throw new UserException(
                    "Activation link has already been used", HttpStatus.BAD_REQUEST);
        }

        if (activationToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new UserException(
                    "Activation link has expired", HttpStatus.BAD_REQUEST);
        }

        Users user = activationToken.getUser();

        if (user.getAccountActive()) {
            throw new UserException(
                    "Account is already activated", HttpStatus.BAD_REQUEST);
        }

        user.setPassword(passwordEncoder.encode(password));
        user.setAccountActive(true);
        user.setActivatedAt(LocalDateTime.now());

        userRepo.save(user);

        activationToken.setUsed(true);
        tokenRepo.save(activationToken);
    }

    @Override
    public void sendActivationLink(Users user) {

        String token = UUID.randomUUID().toString();

        AccountActivationToken activationToken = new AccountActivationToken();

        activationToken.setToken(token);
        activationToken.setUser(user);
        activationToken.setExpiryDate(LocalDateTime.now().plusHours(24));
        activationToken.setUsed(false);

        tokenRepo.save(activationToken);

        String link = activationUrl + "?token=" + token;

        emailService.sendActivationEmail(user.getEmail(), link);
    }
}