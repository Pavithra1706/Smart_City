package in.pavi.controller;

import in.pavi.dto.OfficerDto;
import in.pavi.exception.UserException;
import in.pavi.request.OfficerRequest;
import in.pavi.response.ApiResponse;
import in.pavi.service.CustomUserDetails;
import in.pavi.service.IOfficerService;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/smartcity/officer")
public class OfficerController {

    @Autowired
    private IOfficerService officerService;

//------------------------------- Add Officer-------------------------
    
    @PostMapping("/add")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<?>> addOfficer( @Valid @RequestBody OfficerRequest request,
            BindingResult bindingResult) {

        if (bindingResult.hasErrors()) {
            throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);
        }

        OfficerDto officerDto = officerService.addOfficer(request);

        return new ResponseEntity<>(
                new ApiResponse<OfficerDto>("success", "Officer added successfully", officerDto),
                HttpStatus.CREATED);
    }
    
  //---------------- Add Officer by Department Manager ----------------

    @PostMapping("/manager/add")
    @PreAuthorize("hasRole('DEPARTMENT_MANAGER')")
    public ResponseEntity<ApiResponse<?>> addOfficerByManager(
            @Valid @RequestBody OfficerRequest request,
            BindingResult bindingResult,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        if (bindingResult.hasErrors()) {
            throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);
        }

        String managerEmail = userDetails.getUsername();

        OfficerDto officerDto = officerService.addOfficerByManager(request, managerEmail);

        return new ResponseEntity<>(
                new ApiResponse<OfficerDto>("success", "Officer added successfully", officerDto),
                HttpStatus.CREATED);
    }

 //--------------------------------- Get All Officers---------------------
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<?>> getAllOfficers() {

        List<OfficerDto> officerDtos = officerService.getAllOfficers();

        return new ResponseEntity<>(
                new ApiResponse<List<OfficerDto>>("success", "Officers fetched successfully", officerDtos),
                HttpStatus.OK);
    }
    
  //---------------- Get Officers by Department Manager ----------------

    @GetMapping("/manager/all")
    @PreAuthorize("hasRole('DEPARTMENT_MANAGER')")
    public ResponseEntity<ApiResponse<?>> getOfficersByManager(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        String managerEmail = userDetails.getUsername();

        List<OfficerDto> officerDtos =
                officerService.getOfficersByManager(managerEmail);

        return new ResponseEntity<>(
                new ApiResponse<List<OfficerDto>>(
                        "success",
                        "Department Officers fetched successfully",
                        officerDtos),
                HttpStatus.OK);
    }

//------------------------------- Get Officer By ID-------------------
    @GetMapping("/{officerId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<?>> getOfficerById(@PathVariable Integer officerId) {

        OfficerDto officerDto = officerService.getOfficerById(officerId);

        return new ResponseEntity<>(
                new ApiResponse<OfficerDto>("success", "Officer fetched successfully", officerDto),
                HttpStatus.OK);
    }

//------------------------------------- Update Officer------------------
    @PutMapping("/update/{officerId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<?>> updateOfficer(@PathVariable Integer officerId,
            @Valid @RequestBody OfficerRequest request,
            BindingResult bindingResult) {

        if (bindingResult.hasErrors()) {
            throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);
        }

        OfficerDto officerDto = officerService.updateOfficer(officerId, request);

        return new ResponseEntity<>(
                new ApiResponse<OfficerDto>("success", "Officer updated successfully", officerDto),
                HttpStatus.OK);
    }

//------------------------------- Delete Officer------------------------------
    @DeleteMapping("/delete/{officerId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteOfficer(@PathVariable Integer officerId) {

        officerService.deleteOfficer(officerId);

        return new ResponseEntity<>(
                new ApiResponse<String>("success", "Officer deleted successfully", null),
                HttpStatus.OK);
    }
}