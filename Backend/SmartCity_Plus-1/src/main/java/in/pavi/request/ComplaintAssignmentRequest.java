package in.pavi.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ComplaintAssignmentRequest {

    @NotNull
    private Integer departmentId;

    @NotNull
    private Integer officerId;

}