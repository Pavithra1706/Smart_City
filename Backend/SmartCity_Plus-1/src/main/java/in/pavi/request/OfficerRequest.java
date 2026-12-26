package in.pavi.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class OfficerRequest {

    @NotBlank(message = "Officer name is required")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email")
    private String email;

    @NotBlank(message = "Phone number is required")
    private String phoneNumber;

//    @NotBlank(message = "Password is required")
//    private String password;

    @NotNull(message = "Department ID is required")
    private Integer departmentId;

}