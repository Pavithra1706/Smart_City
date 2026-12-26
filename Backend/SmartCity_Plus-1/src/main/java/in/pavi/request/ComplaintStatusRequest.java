package in.pavi.request;

import in.pavi.enums.ComplaintStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/* Why do we need this class?
Instead of directly passing the status as a URL parameter, we send it in the request body.
officer can send: "IN_PROGRESS" 

 Spring Boot automatically converts the JSON value into the ComplaintStatus enum.
*/
@Data
public class ComplaintStatusRequest {

    @NotNull(message = "Complaint status is required")
    private ComplaintStatus status;

}