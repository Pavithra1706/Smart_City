package in.pavi.service;

public interface IEmailService {

    void sendActivationEmail(String email, String activationLink);

}