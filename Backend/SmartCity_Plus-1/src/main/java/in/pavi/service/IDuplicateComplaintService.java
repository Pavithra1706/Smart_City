package in.pavi.service;

import java.util.List;

import in.pavi.dto.DuplicateComplaintDto;
import in.pavi.request.ComplaintRequest;

public interface IDuplicateComplaintService {

    List<DuplicateComplaintDto> findDuplicateComplaints(ComplaintRequest request);

}