package in.pavi.serviceImpl;

import java.util.List;
import java.util.Map;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import in.pavi.dto.ComplaintPhotoDto;
import in.pavi.entity.Complaint;
import in.pavi.entity.ComplaintPhoto;
import in.pavi.exception.UserException;
import in.pavi.repo.ComplaintPhotoRepo;
import in.pavi.repo.ComplaintRepo;
import in.pavi.service.ICloudinaryService;
import in.pavi.service.IComplaintPhotoService;

@Service
public class ComplaintPhotoServiceImple implements IComplaintPhotoService {

    @Autowired
    private ComplaintPhotoRepo photoRepo;

    @Autowired
    private ComplaintRepo complaintRepo;

    @Autowired
    private ICloudinaryService cloudinaryService;

    @Autowired
    private ModelMapper mapper;

 //-------------------------------------uploadComplaintPhoto-------------
    @Override
    public ComplaintPhotoDto uploadComplaintPhoto(
            Integer complaintId, MultipartFile file, Integer citizenId) {

        Complaint complaint = complaintRepo.findById(complaintId)
                .orElseThrow(() -> new UserException(
                        "Complaint Not Found", HttpStatus.NOT_FOUND));

        if (complaint.getCitizen().getUserId()!=(citizenId)) {
            throw new UserException(
                    "You cannot upload photos for this complaint",
                    HttpStatus.FORBIDDEN);
        }

        if (file == null || file.isEmpty()) {
            throw new UserException(
                    "Please select an image", HttpStatus.BAD_REQUEST);
        }

        if (file.getSize() > 2 * 1024 * 1024) {
            throw new UserException(
                    "Image size must not exceed 2MB", HttpStatus.BAD_REQUEST);
        }

        Map uploadResult = cloudinaryService.uploadFile(file);

        ComplaintPhoto photo = new ComplaintPhoto();

        photo.setImageUrl(uploadResult.get("secure_url").toString());
        photo.setPublicId(uploadResult.get("public_id").toString());
        photo.setComplaint(complaint);

        ComplaintPhoto savedPhoto = photoRepo.save(photo);

        ComplaintPhotoDto photoDto = mapper.map(savedPhoto, ComplaintPhotoDto.class);

        photoDto.setComplaintId(complaintId);

        return photoDto;
    }

//--------------------------------------getComplaintPhotos-----------------------------
    
    @Override
    public List<ComplaintPhotoDto> getComplaintPhotos(Integer complaintId) {

        complaintRepo.findById(complaintId)
                .orElseThrow(() -> new UserException(
                        "Complaint Not Found", HttpStatus.NOT_FOUND));

        List<ComplaintPhoto> photos =
                photoRepo.findByComplaintComplaintId(complaintId);

        List<ComplaintPhotoDto> photoDtos = photos.stream()
                .map(photo -> {
                    ComplaintPhotoDto dto =
                            mapper.map(photo, ComplaintPhotoDto.class);

                    dto.setComplaintId(complaintId);

                    return dto;
                })
                .toList();

        return photoDtos;
    }
//-----------------------------------deleteComplaintPhoto--------------------------
    
    @Override
    public void deleteComplaintPhoto(Integer photoId, Integer citizenId) {

        ComplaintPhoto photo = photoRepo.findById(photoId)
                .orElseThrow(() -> new UserException(
                        "Complaint Photo Not Found", HttpStatus.NOT_FOUND));

        if (photo.getComplaint().getCitizen().getUserId()!=(citizenId)) {
            throw new UserException(
                    "You cannot delete this photo", HttpStatus.FORBIDDEN);
        }

        boolean deleted = cloudinaryService.deleteFile(photo.getPublicId());

        if (!deleted) {
            throw new UserException(
                    "Unable to delete image from Cloudinary",
                    HttpStatus.INTERNAL_SERVER_ERROR);
        }

        photoRepo.delete(photo);
    }
}