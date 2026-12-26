package in.pavi.dto;

import java.time.LocalDateTime;

import in.pavi.enums.ComplaintCategory;
import in.pavi.enums.ComplaintStatus;
import lombok.Data;

@Data
public class DuplicateComplaintDto {

    private Integer complaintId;

    private String title;

    private ComplaintCategory category;

    private ComplaintStatus status;

    private Double latitude;

    private Double longitude;

    private String locationAddress;

    private LocalDateTime createdAt;

    private Double distanceInMeters;
}