package in.pavi.serviceImpl;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

import in.pavi.dto.DepartmentManagerDto;
import in.pavi.entity.Department;
import in.pavi.entity.Users;
import in.pavi.enums.Role;
import in.pavi.exception.UserException;
import in.pavi.repo.DepartmentRepo;
import in.pavi.repo.UserRepo;
import in.pavi.request.DepartmentManagerRequest;
import in.pavi.service.IAccountActivationService;
import in.pavi.service.IDepartmentManagerService;

@Service
public class DepartmentManagerServiceImple implements IDepartmentManagerService {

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
    
//----------------------------------------addDepartmentManager--------------------
    
    @Override
    public DepartmentManagerDto addDepartmentManager(@RequestBody DepartmentManagerRequest request) {

        Users existingUser = userRepo.findByEmail(request.getEmail());

        if (existingUser != null) {
            throw new UserException("Email Already Exists", HttpStatus.CONFLICT);
        }

        Department department = departmentRepo.findById(request.getDepartmentId())
                .orElseThrow(() -> new UserException("Department Not Found", HttpStatus.NOT_FOUND));

        Users manager = mapper.map(request, Users.class);

        //manager.setPassword(passwordEncoder.encode(request.getPassword()));
        manager.setRole(Role.DEPARTMENT_MANAGER);
        manager.setDepartment(department);
        manager.setAccountActive(false);
        
        Users savedManager = userRepo.save(manager);
        
        activationService.sendActivationLink(savedManager);
        
        DepartmentManagerDto managerDto = mapper.map(savedManager, DepartmentManagerDto.class);

        managerDto.setRole(savedManager.getRole().name());
        managerDto.setDepartmentId(department.getDepartmentId());
        managerDto.setDepartmentName(department.getDepartmentName());

        return managerDto;
    }
    
//--------------------------------------getAllDepartmentManagers--------------------
    
    @Override
    public List<DepartmentManagerDto> getAllDepartmentManagers() {

        List<Users> managers = userRepo.findAll().stream()
                .filter(user -> user.getRole() == Role.DEPARTMENT_MANAGER)
                .toList();

        List<DepartmentManagerDto> managerDtos = managers.stream()
                .map(manager -> {
                    DepartmentManagerDto managerDto = mapper.map(manager, DepartmentManagerDto.class);

                    managerDto.setRole(manager.getRole().name());

                    if (manager.getDepartment() != null) {
                        managerDto.setDepartmentId(manager.getDepartment().getDepartmentId());
                        managerDto.setDepartmentName(manager.getDepartment().getDepartmentName());
                    }

                    return managerDto;
                })
                .toList();

        return managerDtos;
    }

//------------------------------------------getDepartmentManagerById---------------------
    
    @Override
    public DepartmentManagerDto getDepartmentManagerById(@PathVariable Integer managerId) {

        Users manager = userRepo.findById(managerId)
                .orElseThrow(() -> new UserException("Department Manager Not Found", HttpStatus.NOT_FOUND));

        if (manager.getRole() != Role.DEPARTMENT_MANAGER) {
            throw new UserException("User is not a Department Manager", HttpStatus.BAD_REQUEST);
        }

        DepartmentManagerDto managerDto = mapper.map(manager, DepartmentManagerDto.class);

        managerDto.setRole(manager.getRole().name());

        if (manager.getDepartment() != null) {
            managerDto.setDepartmentId(manager.getDepartment().getDepartmentId());
            managerDto.setDepartmentName(manager.getDepartment().getDepartmentName());
        }

        return managerDto;
    }
    
//------------------------------------------updateDepartmentManager-----------------------
    @Override
    public DepartmentManagerDto updateDepartmentManager(@PathVariable Integer managerId, @RequestBody DepartmentManagerRequest request) {

        Users manager = userRepo.findById(managerId)
                .orElseThrow(() -> new UserException("Department Manager Not Found", HttpStatus.NOT_FOUND));

        if (manager.getRole() != Role.DEPARTMENT_MANAGER) {
            throw new UserException("User is not a Department Manager", HttpStatus.BAD_REQUEST);
        }

        Users existingUser = userRepo.findByEmail(request.getEmail());

        if (existingUser != null && existingUser.getUserId()!=(managerId)) {
            throw new UserException("Email Already Exists", HttpStatus.CONFLICT);
        }

        Department department = departmentRepo.findById(request.getDepartmentId())
                .orElseThrow(() -> new UserException("Department Not Found", HttpStatus.NOT_FOUND));

        manager.setName(request.getName());
        manager.setEmail(request.getEmail());
        manager.setPhoneNumber(request.getPhoneNumber());
        //manager.setPassword(passwordEncoder.encode(request.getPassword()));
        manager.setDepartment(department);

        Users updatedManager = userRepo.save(manager);

        DepartmentManagerDto managerDto = mapper.map(updatedManager, DepartmentManagerDto.class);

        managerDto.setRole(updatedManager.getRole().name());
        managerDto.setDepartmentId(department.getDepartmentId());
        managerDto.setDepartmentName(department.getDepartmentName());

        return managerDto;
    }
    
//-----------------------------------deleteDepartmentManager----------------------
    
    @Override
    public void deleteDepartmentManager(@PathVariable Integer managerId) {

        Users manager = userRepo.findById(managerId)
                .orElseThrow(() -> new UserException("Department Manager Not Found", HttpStatus.NOT_FOUND));

        if (manager.getRole() != Role.DEPARTMENT_MANAGER) {
            throw new UserException("User is not a Department Manager", HttpStatus.BAD_REQUEST);
        }

        userRepo.delete(manager);
    }
}