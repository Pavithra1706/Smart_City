package in.pavi.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class ComplaintPhoto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer photoId;

    private String imageUrl;

    private String publicId;

    @ManyToOne
    @JoinColumn(name = "complaint_id", nullable = false)
    private Complaint complaint;
}