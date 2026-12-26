package in.pavi.controller;

import java.util.List;

import in.pavi.dto.DepartmentManagerDto;
import in.pavi.exception.UserException;
import in.pavi.request.DepartmentManagerRequest;
import in.pavi.response.ApiResponse;
import in.pavi.service.IDepartmentManagerService;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/smartcity/department-manager")
public class DepartmentManagerController {

    @Autowired
    private IDepartmentManagerService managerService;

//--------------------- Add Department Manager----------------------
    
    @PostMapping("/add")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<?>> addDepartmentManager( @Valid @RequestBody DepartmentManagerRequest request,
            BindingResult bindingResult) {

        if (bindingResult.hasErrors()) {
            throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);
        }

        DepartmentManagerDto managerDto = managerService.addDepartmentManager(request);

        return new ResponseEntity<>(
                new ApiResponse<DepartmentManagerDto>("success", "Department Manager added successfully", managerDto),
                HttpStatus.CREATED);
    }

//------------------------------ Get All Department Managers----------------------------
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<?>> getAllDepartmentManagers() {

        List<DepartmentManagerDto> managerDtos = managerService.getAllDepartmentManagers();

        return new ResponseEntity<>(
                new ApiResponse<List<DepartmentManagerDto>>("success", "Department Managers fetched successfully", managerDtos),
                HttpStatus.OK);
    }

//----------------------------------- Get Department Manager By ID--------------------
    
    @GetMapping("/{managerId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DepartmentManagerDto>> getDepartmentManagerById(@PathVariable Integer managerId) {

        DepartmentManagerDto managerDto = managerService.getDepartmentManagerById(managerId);

        return new ResponseEntity<>(
                new ApiResponse<DepartmentManagerDto>("success", "Department Manager fetched successfully", managerDto),
                HttpStatus.OK);
    }

//------------------------------- Update Department Manager--------------------
    
    @PutMapping("/update/{managerId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<?>> updateDepartmentManager(@PathVariable Integer managerId,
            @Valid @RequestBody DepartmentManagerRequest request, BindingResult bindingResult) {

        if (bindingResult.hasErrors()) {
            throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);
        }

        DepartmentManagerDto managerDto = managerService.updateDepartmentManager(managerId, request);

        return new ResponseEntity<>(
                new ApiResponse<DepartmentManagerDto>("success", "Department Manager updated successfully", managerDto),
                HttpStatus.OK);
    }

//------------------------ Delete Department Manager-----------------------
    
    @DeleteMapping("/delete/{managerId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteDepartmentManager(@PathVariable Integer managerId) {

        managerService.deleteDepartmentManager(managerId);

        return new ResponseEntity<>(
                new ApiResponse<String>("success", "Department Manager deleted successfully", null),
                HttpStatus.OK);
    }
}