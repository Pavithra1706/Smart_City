
package in.pavi.service;

import java.util.List;

import in.pavi.dto.ComplaintDto;
import in.pavi.enums.ComplaintStatus;
import in.pavi.request.ComplaintAssignmentRequest;
import in.pavi.request.ComplaintRequest;

public interface IComplaintService {

    ComplaintDto createComplaint(ComplaintRequest complaintRequest,Integer userId);

    ComplaintDto getComplaintById(Integer complaintId);
    
    List<ComplaintDto> getDepartmentComplaints(String managerEmail);

    List<ComplaintDto> getAllComplaints();

    List<ComplaintDto> getCitizenComplaints(Integer userId);

    void cancelComplaint(Integer complaintId, Integer userId);
    
    ComplaintDto updateComplaintStatus(
            Integer complaintId,
            ComplaintStatus status,
            Integer officerId);
    
    ComplaintDto assignComplaint( 
    		Integer complaintId,
    		ComplaintAssignmentRequest request,
    		String managerEmail
    );
    
    List<ComplaintDto> getOfficerComplaints(Integer officerId);
}
