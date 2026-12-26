package in.pavi.dto;

import lombok.Data;

@Data
public class DepartmentManagerDto {

    private Integer userId;

    private String name;

    private String email;

    private String phoneNumber;

    private String role;

    private Integer departmentId;

    private String departmentName;
}