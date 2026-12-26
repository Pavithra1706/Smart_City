package in.pavi.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class DepartmentRequest {

    @NotBlank(message = "Department name is required")
    private String departmentName;

    @NotBlank(message = "Department description is required")
    @Size(max = 500, message = "Description cannot exceed 500 characters")
    private String description;

}