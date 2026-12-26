
package in.pavi.serviceImpl;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

import in.pavi.dto.OfficerDto;
import in.pavi.entity.Department;
import in.pavi.entity.Users;
import in.pavi.enums.Role;
import in.pavi.exception.UserException;
import in.pavi.repo.DepartmentRepo;
import in.pavi.repo.UserRepo;
import in.pavi.request.OfficerRequest;
import in.pavi.service.IAccountActivationService;
import in.pavi.service.IOfficerService;

@Service
public class OfficerServiceImple implements IOfficerService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private DepartmentRepo departmentRepo;

    @Autowired
    private ModelMapper mapper;

    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private IAccountActivationService activationService;

//----------------------------------addOfficer----------------------------
    
    @Override
    public OfficerDto addOfficer(@RequestBody OfficerRequest request) {

        Users existingUser = userRepo.findByEmail(request.getEmail());

        if (existingUser != null) {
            throw new UserException(
                    "Email Already Exists", HttpStatus.CONFLICT);
        }

        Department department = departmentRepo.findById(request.getDepartmentId())
                .orElseThrow(() -> new UserException(
                	"Department Not Found", HttpStatus.NOT_FOUND));

        Users officerEntity = mapper.map(request, Users.class);

       // officerEntity.setPassword(passwordEncoder.encode(request.getPassword()));

        officerEntity.setRole(Role.OFFICER);
        officerEntity.setDepartment(department);
        
        officerEntity.setAccountActive(false);

        Users savedOfficer = userRepo.save(officerEntity);
        activationService.sendActivationLink(savedOfficer);

        OfficerDto officerDto = mapper.map(savedOfficer, OfficerDto.class);

        officerDto.setDepartmentId(department.getDepartmentId());
        officerDto.setDepartmentName(department.getDepartmentName());

        return officerDto;
    }
//----------------------------------------getAllOfficers-----------------------
    
    @Override
    public List<OfficerDto> getAllOfficers() {

        List<Users> officers = userRepo.findAll().stream()
                .filter(user -> user.getRole() == Role.OFFICER)
                .toList();

        List<OfficerDto> officerDtos = officers.stream()
                .map(officer -> { OfficerDto officerDto = mapper.map(officer, OfficerDto.class);
// why this line ?
           if (officer.getDepartment() != null) {
                 officerDto.setDepartmentId(officer.getDepartment().getDepartmentId());

                 officerDto.setDepartmentName(officer.getDepartment().getDepartmentName());
                    }

                    return officerDto;
                })
                .toList();

        return officerDtos;
    }
    
    @Override
    public List<OfficerDto> getOfficersByManager(String managerEmail) {

        // Find logged-in Department Manager
        Users manager = userRepo.findByEmail(managerEmail);

        if (manager == null || manager.getRole() != Role.DEPARTMENT_MANAGER) {
            throw new UserException("Department Manager Not Found", HttpStatus.NOT_FOUND);
        }

        // Get manager's department
        Department department = manager.getDepartment();

        if (department == null) {
            throw new UserException("Manager has no department assigned", HttpStatus.BAD_REQUEST);
        }

        // Fetch only Officers from manager's department
        List<Users> officers = userRepo.findByRoleAndDepartmentDepartmentId(
                Role.OFFICER, department.getDepartmentId());

        // Convert Users entity into OfficerDto
        return officers.stream()
                .map(officer -> {
                    OfficerDto officerDto = mapper.map(officer, OfficerDto.class);

                    officerDto.setDepartmentId(department.getDepartmentId());
                    officerDto.setDepartmentName(department.getDepartmentName());

                    return officerDto;
                })
                .toList();
    }
    
//-----------------------------------getOfficerById-------------------
    
    @Override
    public OfficerDto getOfficerById(@PathVariable Integer officerId) {

        Users officer = userRepo.findById(officerId)
                .orElseThrow(() -> new UserException(
                        "Officer Not Found", HttpStatus.NOT_FOUND));

        if (officer.getRole() != Role.OFFICER) {
            throw new UserException(
                    "User is not an Officer", HttpStatus.BAD_REQUEST);
        }

        OfficerDto officerDto = mapper.map(officer, OfficerDto.class);

        if (officer.getDepartment() != null) {
            officerDto.setDepartmentId(officer.getDepartment().getDepartmentId());

            officerDto.setDepartmentName(officer.getDepartment().getDepartmentName());
        }

        return officerDto;
    }
    
//------------------------------------updateOfficer-------------------
    
    @Override
    public OfficerDto updateOfficer(@PathVariable Integer officerId, @RequestBody OfficerRequest request) {

        Users officer = userRepo.findById(officerId)
                .orElseThrow(() -> new UserException(
                        "Officer Not Found", HttpStatus.NOT_FOUND));

        if (officer.getRole() != Role.OFFICER) {
            throw new UserException(
                    "User is not an Officer", HttpStatus.BAD_REQUEST);
        }

        Users existingUser = userRepo.findByEmail(request.getEmail());

        if (existingUser != null && existingUser.getUserId()!=(officerId)) {

            throw new UserException(
                    "Email Already Exists", HttpStatus.CONFLICT);
        }

        Department department = departmentRepo.findById(request.getDepartmentId())
                .orElseThrow(() -> new UserException(
                        "Department Not Found", HttpStatus.NOT_FOUND));

        officer.setName(request.getName());
        officer.setEmail(request.getEmail());
        officer.setPhoneNumber(request.getPhoneNumber());
        
      //  officer.setPassword(passwordEncoder.encode(request.getPassword()));
        officer.setDepartment(department);

        Users updatedOfficer = userRepo.save(officer);

        OfficerDto officerDto = mapper.map(updatedOfficer, OfficerDto.class);

        officerDto.setDepartmentId(department.getDepartmentId());
        officerDto.setDepartmentName(department.getDepartmentName());

        return officerDto;
    }
    
//------------------------------deleteOfficer---------------------------
    
    @Override
    public void deleteOfficer(Integer officerId) {

        Users officer = userRepo.findById(officerId)
                .orElseThrow(() -> new UserException(
                        "Officer Not Found", HttpStatus.NOT_FOUND));

        if (officer.getRole() != Role.OFFICER) {
            throw new UserException(
                    "User is not an Officer", HttpStatus.BAD_REQUEST);
        }

        userRepo.delete(officer);
    }

    @Override
    public OfficerDto addOfficerByManager(OfficerRequest request, String managerEmail) {

        // 1. Find the logged-in Department Manager
        Users manager = userRepo.findByEmail(managerEmail);

        if (manager == null || manager.getRole() != Role.DEPARTMENT_MANAGER) {
            throw new UserException("Department Manager Not Found", HttpStatus.NOT_FOUND);
        }

        // 2. Get the manager's department
        Department department = manager.getDepartment();

        if (department == null) {
            throw new UserException("Manager has no department assigned", HttpStatus.BAD_REQUEST);
        }

        // 3. Check whether the email already exists
        Users existingUser = userRepo.findByEmail(request.getEmail());

        if (existingUser != null) {
            throw new UserException("Email Already Exists", HttpStatus.CONFLICT);
        }

        // 4. Create Officer
        Users officerEntity = mapper.map(request, Users.class);

        officerEntity.setRole(Role.OFFICER);

        // Automatically assign manager's department
        officerEntity.setDepartment(department);

        // Account activation through email
        officerEntity.setAccountActive(false);

        // 5. Save Officer
        Users savedOfficer = userRepo.save(officerEntity);

        // 6. Send activation email
        activationService.sendActivationLink(savedOfficer);

        // 7. Convert entity into DTO
        OfficerDto officerDto = mapper.map(savedOfficer, OfficerDto.class);

        officerDto.setDepartmentId(department.getDepartmentId());
        officerDto.setDepartmentName(department.getDepartmentName());

        return officerDto;
    }
}
