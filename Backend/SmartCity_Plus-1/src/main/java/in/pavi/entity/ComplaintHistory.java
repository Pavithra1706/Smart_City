package in.pavi.entity;

import java.time.LocalDateTime;

import in.pavi.enums.ComplaintStatus;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class ComplaintHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer historyId;

    @ManyToOne
    @JoinColumn(name = "complaint_id", nullable = false)
    private Complaint complaint;

    @Enumerated(EnumType.STRING)
    private ComplaintStatus previousStatus;

    @Enumerated(EnumType.STRING)
    private ComplaintStatus newStatus;

    private String remarks;

    private String updatedBy;

    private LocalDateTime updatedAt;
}