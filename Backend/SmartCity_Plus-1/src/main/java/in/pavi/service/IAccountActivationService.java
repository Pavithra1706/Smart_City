package in.pavi.service;

import in.pavi.entity.Users;

public interface IAccountActivationService {

	//This service will handle the password creation process.
    void activateAccount(String token, String password);

    void sendActivationLink(Users user);
}