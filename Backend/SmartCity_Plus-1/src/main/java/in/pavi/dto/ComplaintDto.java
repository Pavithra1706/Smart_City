package in.pavi.dto;

import java.time.LocalDateTime;

import in.pavi.enums.ComplaintCategory;
import in.pavi.enums.ComplaintStatus;
import in.pavi.enums.Priority;
import lombok.Data;

@Data
public class ComplaintDto {

    private Integer complaintId;
    private String title;
    private String description;
    private ComplaintCategory category;
    private ComplaintStatus status;
    private Priority priority;
    private Double latitude;
    private Double longitude;
    private String locationAddress;
    private LocalDateTime createdAt;

    private Integer citizenId;
    private String citizenName;
}