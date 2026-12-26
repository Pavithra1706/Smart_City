package in.pavi.service;

import java.util.List;

import in.pavi.dto.DepartmentDto;
import in.pavi.request.DepartmentRequest;

public interface IDepartmentService {

    DepartmentDto addDepartment(DepartmentRequest request);

    List<DepartmentDto> getAllDepartments();

    DepartmentDto getDepartmentById(Integer departmentId);

    DepartmentDto updateDepartment(Integer departmentId, DepartmentRequest request);

    void deleteDepartment(Integer departmentId);

}