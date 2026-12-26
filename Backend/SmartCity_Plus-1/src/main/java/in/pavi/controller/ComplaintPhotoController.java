package in.pavi.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import in.pavi.dto.ComplaintPhotoDto;
import in.pavi.exception.UserException;
import in.pavi.response.ApiResponse;
import in.pavi.service.CustomUserDetails;
import in.pavi.service.IComplaintPhotoService;

@RestController
@RequestMapping("/smartcity/complaint-photo")
public class ComplaintPhotoController {

    @Autowired
    private IComplaintPhotoService photoService;

//------------------------------ Upload Complaint Photo------------------
    
    @PostMapping(
    	    value = "/upload/{complaintId}",
    	    consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    	)
    	@PreAuthorize("hasRole('CITIZEN')")
    	public ResponseEntity<ApiResponse<ComplaintPhotoDto>> uploadComplaintPhoto(
    	        @PathVariable Integer complaintId,
    	        @RequestParam("file") MultipartFile file,
    	        @AuthenticationPrincipal CustomUserDetails userDetails){

        Integer citizenId = userDetails.getUser().getUserId();

        ComplaintPhotoDto photoDto =
                photoService.uploadComplaintPhoto(complaintId, file, citizenId);

        return new ResponseEntity<>(
                new ApiResponse<ComplaintPhotoDto>("success", "Complaint photo uploaded successfully", photoDto),
                HttpStatus.CREATED);
    }

//----------------------------- Get Complaint Photos-----------------------------
    
    @GetMapping("/{complaintId}")
    @PreAuthorize("hasAnyRole('CITIZEN','OFFICER','DEPARTMENT_MANAGER','ADMIN')")
    public ResponseEntity<ApiResponse<List<ComplaintPhotoDto>>> getComplaintPhotos(
            @PathVariable Integer complaintId) {

        List<ComplaintPhotoDto> photoDtos = photoService.getComplaintPhotos(complaintId);

        return new ResponseEntity<>(
                new ApiResponse<List<ComplaintPhotoDto>>("success", "Complaint photos fetched successfully", photoDtos),
                HttpStatus.OK);
    }

//----------------------------- Delete Complaint Photo----------------------
    
    @DeleteMapping("/delete/{photoId}")
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<ApiResponse<String>> deleteComplaintPhoto(
            @PathVariable Integer photoId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        Integer citizenId = userDetails.getUser().getUserId();

        photoService.deleteComplaintPhoto(photoId, citizenId);

        return new ResponseEntity<>(
                new ApiResponse<String>("success", "Complaint photo deleted successfully", null),
                HttpStatus.OK);
    }
}