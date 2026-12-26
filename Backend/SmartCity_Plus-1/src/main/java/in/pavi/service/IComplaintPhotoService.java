package in.pavi.service;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import in.pavi.dto.ComplaintPhotoDto;

public interface IComplaintPhotoService {

    ComplaintPhotoDto uploadComplaintPhoto(
            Integer complaintId, MultipartFile file, Integer citizenId);

    List<ComplaintPhotoDto> getComplaintPhotos(Integer complaintId);

    void deleteComplaintPhoto(Integer photoId, Integer citizenId);
}