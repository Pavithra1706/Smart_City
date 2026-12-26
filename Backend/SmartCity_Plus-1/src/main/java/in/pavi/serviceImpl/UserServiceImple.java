
package in.pavi.serviceImpl;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.cloudinary.Cloudinary;

import in.pavi.dto.UserDto;
import in.pavi.entity.Users;
import in.pavi.enums.Role;
import in.pavi.exception.UserException;
import in.pavi.repo.UserRepo;
import in.pavi.request.UserSigninRequest;
import in.pavi.request.UserSignupRequest;
import in.pavi.service.IuserService;
import in.pavi.utils.JwtUtil;
import in.pavi.service.ICloudinaryService;

@Service
public class UserServiceImple implements IuserService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private ICloudinaryService cloudinaryService;

    
    @Autowired
    private ModelMapper mapper;
    
    

    //--------------------------------SignUp--------------------------
    
    @Override
    public Map<String, Object> registerUser(UserSignupRequest signupRequest) {

        //  Check whether the email already exists
        
        if (userRepo.existsByEmail(signupRequest.getEmail())) {
        	
            throw new UserException("Email already registered",HttpStatus.CONFLICT );
        }

        //  Create a new Users entity
        Users user = new Users();

        user.setName(signupRequest.getName());
        user.setEmail(signupRequest.getEmail());
        user.setPhoneNumber(signupRequest.getPhoneNumber());

        //  Encode the password before saving
        user.setPassword( passwordEncoder.encode(signupRequest.getPassword()));

        // Assign the public registration role on the server
        user.setRole(Role.CITIZEN);
        user.setCreatedAt(LocalDateTime.now());

        //  Save the user in the database
        Users savedUser = userRepo.save(user);
        
        Map<String, Object> response = new HashMap<>();
        // Prepare the response
        response.put("success", true);
        response.put("message", "Citizen registered successfully");
        response.put("userId", savedUser.getUserId());
        response.put("name", savedUser.getName());
        response.put("email", savedUser.getEmail());
        response.put("role", savedUser.getRole());

        return response;
    }

    //--------------------------------SignIn--------------------------

    @Override
	public Map<String, Object> signIn(UserSigninRequest signinRequest) {

    Users user = userRepo.findByEmail(signinRequest.getEmail());

    if (user == null)
        throw new UserException("User not found", HttpStatus.NOT_FOUND);
    
 // Check whether the account is activated
    if (Boolean.FALSE.equals(user.getAccountActive())) {
        throw new UserException(
                "Please activate your account using the email link before logging in",
                HttpStatus.FORBIDDEN);
    }

    if (!passwordEncoder.matches(
            signinRequest.getPassword(), user.getPassword()))

        throw new UserException("Invalid password", HttpStatus.UNAUTHORIZED);

       Map<String, Object> claims = new HashMap<>();

        claims.put("userid", user.getUserId());
        claims.put("role", user.getRole());

       String token = jwtUtil.generateToken(user.getEmail(), claims);

       UserDto userDto = mapper.map(user, UserDto.class);

       userDto.setPassword(null);

       Map<String, Object> data = new HashMap<>();

        data.put("token", token);
        data.put("user", userDto);

        System.out.println(data);

         return data;
       }




	//------------------------------GetProfile---------------------

    @Override
    public UserDto getUserProfile(Integer id) {

        Users user = userRepo.findById(id)
                .orElseThrow(() ->new UserException("User not found",HttpStatus.NOT_FOUND));

        UserDto userDTO = mapper.map(user, UserDto.class);

        userDTO.setPassword(null);

        return userDTO;
    
    }

  //------------------------------UpdateProfile---------------------
    	@Override
    	public void updateUserProfile(Integer userId, String name, String phoneNumber, String isChanged,
		MultipartFile imageFile) {
	
    		Users user = userRepo.findById(userId)
             .orElseThrow(() ->new UserException("User not found",HttpStatus.NOT_FOUND));

    		if (imageFile != null && imageFile.getSize() > 2 * 1024 * 1024) {

    				throw new UserException( "Image size must be less than 2MB",HttpStatus.BAD_REQUEST);
    			}

     if ("true".equalsIgnoreCase(isChanged)) {

         if (user.getProfileImgUrlPublicId() != null) {

             cloudinaryService.deleteFile(user.getProfileImgUrlPublicId());

             user.setProfileImgUrl(null);
             user.setProfileImgUrlPublicId(null);
         }

         if (imageFile != null && !imageFile.isEmpty()) {

             Map<String, Object> uploadResult =
                     cloudinaryService.uploadFile(imageFile);

             user.setProfileImgUrl(
                     (String) uploadResult.get("secure_url")
             );

             user.setProfileImgUrlPublicId(
                     (String) uploadResult.get("public_id")
             );
         }
     }

     user.setName(name);
     user.setPhoneNumber(phoneNumber);

     userRepo.save(user);
	
    	}

    }
