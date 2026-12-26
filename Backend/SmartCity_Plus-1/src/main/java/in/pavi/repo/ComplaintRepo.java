package in.pavi.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import in.pavi.entity.Complaint;
import in.pavi.enums.ComplaintCategory;
import in.pavi.enums.ComplaintStatus;

@Repository
public interface ComplaintRepo
        extends JpaRepository<Complaint, Integer> {

    List<Complaint> findByCitizenUserId(Integer userId);
    
    List<Complaint> findByAssignedOfficerUserId(Integer officerId);
    
    List<Complaint> findByCategoryAndStatusNotIn(ComplaintCategory category, List<ComplaintStatus> statuses);
    
    List<Complaint> findByDepartmentDepartmentId(Integer departmentId);
}