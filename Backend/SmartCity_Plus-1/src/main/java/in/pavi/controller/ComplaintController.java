
package in.pavi.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import in.pavi.dto.ComplaintDto;
import in.pavi.enums.Role;
import in.pavi.exception.UserException;
import in.pavi.request.ComplaintAssignmentRequest;
import in.pavi.request.ComplaintRequest;
import in.pavi.request.ComplaintStatusRequest;
import in.pavi.response.ApiResponse;
import in.pavi.service.CustomUserDetails;
import in.pavi.service.IComplaintService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/smartcity/complaint")
public class ComplaintController {

    @Autowired
    private IComplaintService complaintService;

    //------------------------- Create complaint----------------------
    
    @PostMapping("/create/{userId}")
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<ApiResponse> createComplaint( @PathVariable Integer userId, @Valid @RequestBody ComplaintRequest request,
            BindingResult bindingResult, @AuthenticationPrincipal CustomUserDetails userDetails) {

    	 if (bindingResult.hasErrors())
             throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);
    	 
    	// Get the logged-in citizen's ID from JWT authentication
    	    Integer loggedInUserId = userDetails.getUser().getUserId();

    	    // Check whether the URL userId belongs to the logged-in citizen
    	    if (!loggedInUserId.equals(userId)) {
    	        throw new UserException("You are not authorized to create a complaint for this user",
    	                HttpStatus.FORBIDDEN);
    	    }

        ComplaintDto complaintDto = complaintService.createComplaint(request, loggedInUserId);

        return new ResponseEntity<>(
                new ApiResponse<ComplaintDto>( "success", "Complaint created successfully", complaintDto),
                HttpStatus.CREATED);
    }

    //-------------------------- Get complaint by ID----------------
    
    @GetMapping("/{complaintId}")
    public ResponseEntity<ApiResponse> getComplaintById( @PathVariable Integer complaintId) {

        ComplaintDto complaintDto = complaintService.getComplaintById(complaintId);

        return new ResponseEntity<>(
                new ApiResponse<ComplaintDto>("success","Complaint fetched successfully", complaintDto),
                HttpStatus.OK);
    }

    //-------------------------- Get all complaints------------------
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse> getAllComplaints() {

        List<ComplaintDto> complaintDtos = complaintService.getAllComplaints();

        return new ResponseEntity<>(
                new ApiResponse<List<ComplaintDto>>("success","Complaints fetched successfully", complaintDtos),
                HttpStatus.OK);
    }
    
  //---------------- Get Department Complaints ----------------

    @GetMapping("/manager/my-department")
    @PreAuthorize("hasRole('DEPARTMENT_MANAGER')")
    public ResponseEntity<ApiResponse<List<ComplaintDto>>> getDepartmentComplaints(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        String managerEmail = userDetails.getUsername();

        List<ComplaintDto> complaintDtos =
                complaintService.getDepartmentComplaints(managerEmail);

        return new ResponseEntity<>(
                new ApiResponse<List<ComplaintDto>>(
                        "success",
                        "Department complaints fetched successfully",
                        complaintDtos),
                HttpStatus.OK);
    }

    //-------------------------- Get complaints by citizen ID------------
    
    @GetMapping("/citizen/{userId}")
    @PreAuthorize("hasAnyRole('CITIZEN', 'ADMIN')")
    public ResponseEntity<ApiResponse> getCitizenComplaints(@PathVariable Integer userId,
    		@AuthenticationPrincipal CustomUserDetails userDetails) {
    	
    	 // Only ADMIN can access another citizen's complaints
        if (userDetails.getUser().getRole() == Role.CITIZEN &&
                userDetails.getUser().getUserId()!=(userId)) {

            throw new UserException(
                    "You are not authorized to view these complaints",
                    HttpStatus.FORBIDDEN);
        }

        List<ComplaintDto> complaintDtos = complaintService.getCitizenComplaints(userId);

        return new ResponseEntity<>(
                new ApiResponse<List<ComplaintDto>>("success","Citizen complaints fetched successfully", complaintDtos),
                HttpStatus.OK);
    }

    //---------------------------- Cancel complaint-------------------
    
    @PutMapping("/cancel/{complaintId}/{userId}")
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<ApiResponse> cancelComplaint(@PathVariable Integer complaintId,@PathVariable Integer userId,
    		@AuthenticationPrincipal CustomUserDetails userDetails) {
    	
    	Integer loggedInUserId = userDetails.getUser().getUserId();

        if (!loggedInUserId.equals(userId)) {
            throw new UserException(
                    "You are not authorized to cancel this complaint",
                    HttpStatus.FORBIDDEN);
        }

        complaintService.cancelComplaint(complaintId, userId);

        return new ResponseEntity<>(
                new ApiResponse<String>("success","Complaint cancelled successfully", null),
                HttpStatus.OK);
    }
    
    
 //---------------------------- Update complaint status---------------
    
    @PutMapping("/update-status/{complaintId}")
    @PreAuthorize("hasRole('OFFICER')")
    public ResponseEntity<ApiResponse<ComplaintDto>> updateComplaintStatus(@PathVariable Integer complaintId,
            @Valid @RequestBody ComplaintStatusRequest request,
            BindingResult bindingResult,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        if (bindingResult.hasErrors()) {
            throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);
        }

        Integer officerId = userDetails.getUser().getUserId();

        ComplaintDto complaintDto = complaintService.updateComplaintStatus(complaintId, request.getStatus(), officerId);

        return new ResponseEntity<>(
                new ApiResponse<ComplaintDto>("success", "Complaint status updated successfully", complaintDto),
                HttpStatus.OK);
    }
    
//--------------------------------assignComplaint-----------------------
    
    @PutMapping("/assign/{complaintId}")
    @PreAuthorize("hasRole('DEPARTMENT_MANAGER')")
    public ResponseEntity<ApiResponse<?>> assignComplaint(
            @PathVariable Integer complaintId,
            @Valid @RequestBody ComplaintAssignmentRequest request,
            BindingResult bindingResult,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        if (bindingResult.hasErrors()) {
            throw new UserException("Invalid User Input", HttpStatus.BAD_REQUEST);
        }

        String managerEmail = userDetails.getUsername();

        ComplaintDto complaintDto = complaintService.assignComplaint(complaintId, request, managerEmail);

        return new ResponseEntity<>(
                new ApiResponse<ComplaintDto>("success", "Complaint assigned successfully", complaintDto),
                HttpStatus.OK);
    }
    
//-----------------------------------getOfficerComplaints-------------------------
    
    @GetMapping("/officer/my-complaints")
    @PreAuthorize("hasRole('OFFICER')")
    public ResponseEntity<ApiResponse<List<ComplaintDto>>> getOfficerComplaints(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        Integer officerId = userDetails.getUser().getUserId();

        List<ComplaintDto> complaintDtos = complaintService.getOfficerComplaints(officerId);

        return new ResponseEntity<>(
                new ApiResponse<List<ComplaintDto>>("success", "Officer complaints fetched successfully", complaintDtos),
                HttpStatus.OK);
    }
}
