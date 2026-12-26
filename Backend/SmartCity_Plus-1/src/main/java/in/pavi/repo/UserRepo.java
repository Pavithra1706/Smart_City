package in.pavi.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import in.pavi.entity.Users;
import in.pavi.enums.Role;

public interface UserRepo extends JpaRepository<Users, Integer>{
	
	Users findByEmail(String email);
	
	boolean existsByEmail(String email);
	
	List<Users> findByRoleAndDepartmentDepartmentId(Role role, Integer departmentId);
}
