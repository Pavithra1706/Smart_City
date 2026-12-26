
package in.pavi.serviceImpl;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

import in.pavi.dto.DepartmentDto;
import in.pavi.entity.Department;
import in.pavi.exception.UserException;
import in.pavi.repo.DepartmentRepo;
import in.pavi.request.DepartmentRequest;
import in.pavi.service.IDepartmentService;

@Service
public class DepartmentServiceImple implements IDepartmentService {

    @Autowired
    private DepartmentRepo departmentRepo;

    @Autowired
    private ModelMapper mapper;

    //---------------------addDepartment--------------------
    
    @Override
    public DepartmentDto addDepartment(@RequestBody  DepartmentRequest request) {

        Department department = departmentRepo.findByDepartmentName(request.getDepartmentName());

        if (department != null) {
            throw new UserException(
                    "Department Already Exists", HttpStatus.CONFLICT);
        }

        Department departmentEntity = mapper.map(request, Department.class);

        Department savedDepartment = departmentRepo.save(departmentEntity);

        DepartmentDto departmentDto = mapper.map(savedDepartment, DepartmentDto.class);

        return departmentDto;
    }

    //-------------------------getAllDepartments---------------------
    
    @Override
    public List<DepartmentDto> getAllDepartments() {

        List<Department> departments = departmentRepo.findAll();

        List<DepartmentDto> departmentDtos = departments.stream()
                .map(department -> mapper.map(department, DepartmentDto.class))
                .toList();

        return departmentDtos;
    }

    //--------------------------------getDepartmentById------------------
    
    @Override
    public DepartmentDto getDepartmentById(@PathVariable Integer departmentId) {

        Department department = departmentRepo.findById(departmentId)
        		
                .orElseThrow(() -> new UserException(
                		"Department Not Found", HttpStatus.NOT_FOUND));

        DepartmentDto departmentDto = mapper.map(department, DepartmentDto.class);

        return departmentDto;
    }

    //---------------------------updateDepartment---------------------------
    
    @Override
    public DepartmentDto updateDepartment(@PathVariable Integer departmentId,@RequestBody DepartmentRequest request) {

        Department department = departmentRepo.findById(departmentId)
        		
                .orElseThrow(() -> new UserException(
                        "Department Not Found", HttpStatus.NOT_FOUND));

        Department existingDepartment = departmentRepo.findByDepartmentName(request.getDepartmentName());

        if (existingDepartment != null &&
                !existingDepartment.getDepartmentId().equals(departmentId)) {

            throw new UserException(
                    "Department Name Already Exists", HttpStatus.CONFLICT);
        }

        department.setDepartmentName(request.getDepartmentName());
        department.setDescription(request.getDescription());

        Department updatedDepartment = departmentRepo.save(department);

        DepartmentDto departmentDto = mapper.map(updatedDepartment, DepartmentDto.class);

        return departmentDto;
    }
    
//------------------------------deleteDepartment----------------
    
    @Override
    public void deleteDepartment(@PathVariable Integer departmentId) {

        Department department = departmentRepo.findById(departmentId)
                .orElseThrow(() -> new UserException(
                        "Department Not Found", HttpStatus.NOT_FOUND));

        departmentRepo.delete(department);
    }
}
