package in.pavi.service;

import java.util.List;

import in.pavi.dto.DepartmentManagerDto;
import in.pavi.request.DepartmentManagerRequest;

public interface IDepartmentManagerService {

    DepartmentManagerDto addDepartmentManager(DepartmentManagerRequest request);

    List<DepartmentManagerDto> getAllDepartmentManagers();

    DepartmentManagerDto getDepartmentManagerById(Integer managerId);

    DepartmentManagerDto updateDepartmentManager(Integer managerId, DepartmentManagerRequest request);

    void deleteDepartmentManager(Integer managerId);
}