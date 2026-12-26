package in.pavi.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import in.pavi.dto.DuplicateComplaintDto;
import in.pavi.request.ComplaintRequest;
import in.pavi.response.ApiResponse;
import in.pavi.service.IDuplicateComplaintService;

@RestController
@RequestMapping("/smartcity/complaint")
public class DuplicateComplaintController {

    @Autowired
    private IDuplicateComplaintService duplicateService;
    
//------------------------------------------checkDuplicates-------------------------------
    
    @PostMapping("/check-duplicates")
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<ApiResponse<List<DuplicateComplaintDto>>> checkDuplicates(@RequestBody ComplaintRequest request) {

        List<DuplicateComplaintDto> duplicateDtos = duplicateService.findDuplicateComplaints(request);

        return new ResponseEntity<>(
                new ApiResponse<List<DuplicateComplaintDto>>("success", "Duplicate complaints checked successfully", duplicateDtos),
                HttpStatus.OK);
    }
}