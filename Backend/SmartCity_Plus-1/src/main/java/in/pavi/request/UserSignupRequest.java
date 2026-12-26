
package in.pavi.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import lombok.Data;

@Data
public class UserSignupRequest {

    @NotBlank
    
    private String name;

    @NotBlank
    @Email
    
    private String email;

    @NotBlank
    
    private String phoneNumber;

    @NotBlank
    private String password;

}
