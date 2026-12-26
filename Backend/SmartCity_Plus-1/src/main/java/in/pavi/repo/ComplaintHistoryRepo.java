package in.pavi.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import in.pavi.entity.ComplaintHistory;

@Repository
public interface ComplaintHistoryRepo extends JpaRepository<ComplaintHistory, Integer> {

    List<ComplaintHistory> findByComplaintComplaintId(Integer complaintId);
}