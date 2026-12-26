package in.pavi.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import in.pavi.entity.ComplaintPhoto;

@Repository
public interface ComplaintPhotoRepo extends JpaRepository<ComplaintPhoto, Integer> {

    List<ComplaintPhoto> findByComplaintComplaintId(Integer complaintId);

}