
package in.pavi.entity;

import java.time.LocalDateTime;

import in.pavi.enums.ComplaintCategory;
import in.pavi.enums.ComplaintStatus;
import in.pavi.enums.Priority;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

import lombok.Data;

@Entity
@Data
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer complaintId;

    private String title;

    @Column(length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    private ComplaintCategory category;

    @Enumerated(EnumType.STRING)
    private ComplaintStatus status;

    @Enumerated(EnumType.STRING)
    private Priority priority;

    private Double latitude;

    private Double longitude;

    private String locationAddress;

    private LocalDateTime createdAt;

    @ManyToOne
    @JoinColumn(name = "citizen_id", nullable = false)
    private Users citizen;
    
    @ManyToOne
    @JoinColumn(name = "department_id")
    private Department department;

    @ManyToOne
    @JoinColumn(name = "assigned_officer_id")
    private Users assignedOfficer;
}
