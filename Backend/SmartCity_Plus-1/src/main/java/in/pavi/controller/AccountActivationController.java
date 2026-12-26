package in.pavi.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import in.pavi.request.AccountActivationRequest;
import in.pavi.response.ApiResponse;
import in.pavi.service.IAccountActivationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/smartcity/auth")
public class AccountActivationController {

    @Autowired
    private IAccountActivationService activationService;

    @PostMapping("/activate-account")
    public ResponseEntity<ApiResponse<String>> activateAccount(
            @Valid @RequestBody AccountActivationRequest request) {

        activationService.activateAccount( request.getToken(), request.getPassword());

        return new ResponseEntity<>(
                new ApiResponse<String>("success","Account activated successfully. You can now log in.", null),
                HttpStatus.OK);
    }
}