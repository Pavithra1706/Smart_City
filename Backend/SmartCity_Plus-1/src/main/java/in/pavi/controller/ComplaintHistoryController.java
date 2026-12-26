package in.pavi.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import in.pavi.dto.ComplaintHistoryDto;
import in.pavi.response.ApiResponse;
import in.pavi.service.IComplaintHistoryService;

@RestController
@RequestMapping("/smartcity/complaint-history")
public class ComplaintHistoryController {

    @Autowired
    private IComplaintHistoryService historyService;

    @GetMapping("/{complaintId}")
    @PreAuthorize("hasAnyRole('CITIZEN','OFFICER','DEPARTMENT_MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<List<ComplaintHistoryDto>>> getComplaintHistory(
            @PathVariable Integer complaintId) {

        List<ComplaintHistoryDto> historyDtos =
                historyService.getComplaintHistory(complaintId);

        return new ResponseEntity<>(
                new ApiResponse<List<ComplaintHistoryDto>>(
                        "success", "Complaint history fetched successfully", historyDtos),
                HttpStatus.OK);
    }
}