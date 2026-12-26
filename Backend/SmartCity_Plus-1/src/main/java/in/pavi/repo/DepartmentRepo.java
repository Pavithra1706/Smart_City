package in.pavi.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import in.pavi.entity.Department;

@Repository
public interface DepartmentRepo extends JpaRepository<Department, Integer> {

    Department findByDepartmentName(String departmentName);

    boolean existsByDepartmentName(String departmentName);

}