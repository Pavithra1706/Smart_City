
package in.pavi.service;

import java.util.Map;

import org.springframework.web.multipart.MultipartFile;

import in.pavi.dto.UserDto;
import in.pavi.request.UserSigninRequest;
import in.pavi.request.UserSignupRequest;

public interface IuserService {

    Map<String, Object> registerUser(UserSignupRequest signupRequest);

    Map<String, Object> signIn(UserSigninRequest signinRequest);
    
    UserDto getUserProfile(Integer id);

    void updateUserProfile(
            Integer userId,
            String name,
            String phoneNumber,
            String isChanged,
            MultipartFile imageFile
    );
}
