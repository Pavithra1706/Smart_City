
package in.pavi.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import in.pavi.dto.DepartmentDto;
import in.pavi.exception.UserException;
import in.pavi.request.DepartmentRequest;
import in.pavi.response.ApiResponse;
import in.pavi.service.IDepartmentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/smartcity/department")
public class DepartmentController {

    @Autowired
    private IDepartmentService departmentService;

//---------------------------------- Add department------------------------------
    
    @PostMapping("/add")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DepartmentDto>> addDepartment( @Valid @RequestBody DepartmentRequest request,
            BindingResult bindingResult) {

        if (bindingResult.hasErrors())
            throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);

        DepartmentDto departmentDto = departmentService.addDepartment(request);

        return new ResponseEntity<>(
                new ApiResponse<DepartmentDto>("success", "Department added successfully", departmentDto),
                HttpStatus.CREATED);
    }

//--------------------------------- Get all departments--------------------
    
    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<DepartmentDto>>> getAllDepartments() {

        List<DepartmentDto> departmentDtos = departmentService.getAllDepartments();

        return new ResponseEntity<>(
                new ApiResponse<List<DepartmentDto>>("success", "Departments fetched successfully", departmentDtos),
                HttpStatus.OK);
    }

//--------------------------------- Get department by ID---------------------
    
    @GetMapping("/{departmentId}")
    public ResponseEntity<ApiResponse<DepartmentDto>> getDepartmentById(@PathVariable Integer departmentId) {

        DepartmentDto departmentDto = departmentService.getDepartmentById(departmentId);

        return new ResponseEntity<>(
                new ApiResponse<DepartmentDto>("success", "Department fetched successfully", departmentDto),
                HttpStatus.OK);
    }

//-------------------------------------- Update department---------------------------
    
    @PutMapping("/update/{departmentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DepartmentDto>> updateDepartment(
            @PathVariable Integer departmentId,
            @Valid @RequestBody DepartmentRequest request,
            BindingResult bindingResult) {

        if (bindingResult.hasErrors())
            throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);

        DepartmentDto departmentDto = departmentService.updateDepartment(departmentId, request);

        return new ResponseEntity<>(
                new ApiResponse<DepartmentDto>("success", "Department updated successfully", departmentDto),
                HttpStatus.OK);
    }

//-------------------------------- Delete department-----------------------
    
    @DeleteMapping("/delete/{departmentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteDepartment(@PathVariable Integer departmentId) {

        departmentService.deleteDepartment(departmentId);

        return new ResponseEntity<>(
                new ApiResponse<String>("success", "Department deleted successfully", null),
                HttpStatus.OK);
    }
}
