package in.pavi.dto;

import lombok.Data;

@Data
public class ComplaintPhotoDto {

    private Integer photoId;

    private Integer complaintId;

    private String imageUrl;

}