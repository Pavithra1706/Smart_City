package in.pavi.dto;

import java.time.LocalDateTime;

import in.pavi.enums.ComplaintStatus;
import lombok.Data;

@Data
public class ComplaintHistoryDto {

    private Integer historyId;

    private Integer complaintId;

    private ComplaintStatus previousStatus;

    private ComplaintStatus newStatus;

    private String remarks;

    private String updatedBy;

    private LocalDateTime updatedAt;
}