package in.pavi.dto;

import lombok.Data;

@Data
public class UserDto {

    private Integer userId;
    private String name;
    private String email;
    private String phoneNumber;
    private String password;
    private String role;
    private String profileImgUrl;
}