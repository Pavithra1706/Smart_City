package in.pavi.serviceImpl;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;

import in.pavi.dto.DuplicateComplaintDto;
import in.pavi.entity.Complaint;
import in.pavi.enums.ComplaintStatus;
import in.pavi.exception.UserException;
import in.pavi.repo.ComplaintRepo;
import in.pavi.request.ComplaintRequest;
import in.pavi.service.IDuplicateComplaintService;

@Service
public class DuplicateComplaintServiceImple implements IDuplicateComplaintService {

    @Autowired
    private ComplaintRepo complaintRepo;

    @Autowired
    private ModelMapper mapper;
    
//-------------------------------------findDuplicateComplaints----------------------
    
    @Override
    public List<DuplicateComplaintDto> findDuplicateComplaints(@RequestBody ComplaintRequest request) {

        if (request.getLatitude() == null || request.getLongitude() == null) {
            throw new UserException(
                    "Location is required for duplicate detection",
                    org.springframework.http.HttpStatus.BAD_REQUEST);
        }

        List<Complaint> complaints = complaintRepo.findByCategoryAndStatusNotIn( request.getCategory(),
                        List.of(ComplaintStatus.CANCELLED, ComplaintStatus.REJECTED));

        List<DuplicateComplaintDto> duplicateDtos = complaints.stream()
                .filter(complaint -> complaint.getLatitude() != null
                        && complaint.getLongitude() != null)
                .map(complaint -> {

                    double distance = calculateDistance(
                            request.getLatitude(),
                            request.getLongitude(),
                            complaint.getLatitude(),
                            complaint.getLongitude());

                    DuplicateComplaintDto dto =  mapper.map(complaint, DuplicateComplaintDto.class);

                    dto.setDistanceInMeters(distance);

                    return dto;
                })
                .filter(dto -> dto.getDistanceInMeters() <= 100)
                .toList();

        return duplicateDtos;
    }

    // Calculate distance using Haversine formula
    private double calculateDistance(
            double lat1, double lon1,
            double lat2, double lon2) {

        double earthRadius = 6371000;

        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);

        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1))
                * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2)
                * Math.sin(lonDistance / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return earthRadius * c;
    }
}