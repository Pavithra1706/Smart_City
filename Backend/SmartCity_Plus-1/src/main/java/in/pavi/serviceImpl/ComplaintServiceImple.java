
package in.pavi.serviceImpl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;

import in.pavi.dto.ComplaintDto;
import in.pavi.dto.DuplicateComplaintDto;
import in.pavi.entity.Complaint;
import in.pavi.entity.ComplaintHistory;
import in.pavi.entity.Department;
import in.pavi.entity.Users;
import in.pavi.enums.ComplaintCategory;
import in.pavi.enums.ComplaintStatus;
import in.pavi.enums.Priority;
import in.pavi.enums.Role;
import in.pavi.exception.UserException;
import in.pavi.repo.ComplaintHistoryRepo;
import in.pavi.repo.ComplaintRepo;
import in.pavi.repo.DepartmentRepo;
import in.pavi.repo.UserRepo;
import in.pavi.request.ComplaintAssignmentRequest;
import in.pavi.request.ComplaintRequest;
import in.pavi.service.IComplaintService;
import in.pavi.service.IDuplicateComplaintService;

@Service
public class ComplaintServiceImple implements IComplaintService {

    @Autowired
    private ComplaintRepo complaintRepo;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private ModelMapper mapper;
    
    @Autowired
    private DepartmentRepo departmentRepo;
    
    @Autowired
    private ComplaintHistoryRepo historyRepo;
    
    @Autowired
    private IDuplicateComplaintService duplicateService;

//-------------------------------------createComplaint----------------------
    
    @Override
    public ComplaintDto createComplaint(ComplaintRequest request, Integer userId) {

        Users citizen = userRepo.findById(userId)
                .orElseThrow(() -> new UserException(
                        "Citizen not found", HttpStatus.NOT_FOUND));

        // Check for duplicate complaints
			/* Duplicate list is empty → Save complaint.
			Duplicate list has records and confirmation is false → Return HTTP 409.
			Duplicate list has records and confirmation is true → Save complaint.*/
        
        List<DuplicateComplaintDto> duplicates = duplicateService.findDuplicateComplaints(request);

        if (!duplicates.isEmpty()
                && !Boolean.TRUE.equals(request.getConfirmDuplicate())) {

            throw new UserException(
                    "Possible duplicate complaints found. Please review and confirm.",
                    HttpStatus.CONFLICT);
        }

        Complaint complaintEntity = mapper.map(request, Complaint.class);

        complaintEntity.setCreatedAt(LocalDateTime.now());
        complaintEntity.setStatus(ComplaintStatus.SUBMITTED);
        complaintEntity.setPriority(getPriority(complaintEntity.getCategory()));
        complaintEntity.setCitizen(citizen);

        Complaint savedComplaint = complaintRepo.save(complaintEntity);

        ComplaintDto complaintDto = mapper.map(savedComplaint, ComplaintDto.class);

        complaintDto.setCitizenId(citizen.getUserId());
        complaintDto.setCitizenName(citizen.getName());

        return complaintDto;
    }

//------------------------------------getComplaintById-----------------------------

		@Override
		public ComplaintDto getComplaintById(@PathVariable Integer complaintId) {

		    Complaint complaint = complaintRepo.findById(complaintId)
		    		
		            .orElseThrow(() -> new UserException("Complaint not found", HttpStatus.NOT_FOUND));

		    ComplaintDto complaintDto = mapper.map(complaint, ComplaintDto.class);

		    complaintDto.setCitizenId(complaint.getCitizen().getUserId());
		    complaintDto.setCitizenName(complaint.getCitizen().getName());

		    return complaintDto;
		}
		
//-----------------------------getAllComplaints-------------------
		
		@Override
		public List<ComplaintDto> getAllComplaints() {

		    List<Complaint> complaints = complaintRepo.findAll();

		    List<ComplaintDto> complaintDtos = complaints.stream()
		              .map(complaint -> { ComplaintDto complaintDto = mapper.map(complaint, ComplaintDto.class);

		                complaintDto.setCitizenId(complaint.getCitizen().getUserId());
		                complaintDto.setCitizenName(complaint.getCitizen().getName());

		                return complaintDto;
		                }) .toList();

		    return complaintDtos;
		}
		
		@Override
		public List<ComplaintDto> getDepartmentComplaints(String managerEmail) {

		    // 1. Find logged-in Department Manager
		    Users manager = userRepo.findByEmail(managerEmail);

		    if (manager == null || manager.getRole() != Role.DEPARTMENT_MANAGER) {
		        throw new UserException("Department Manager Not Found", HttpStatus.NOT_FOUND);
		    }

		    // 2. Get manager's department
		    Department department = manager.getDepartment();

		    if (department == null) {
		        throw new UserException(
		                "Manager has no department assigned",
		                HttpStatus.BAD_REQUEST);
		    }

		    // 3. Fetch complaints belonging to manager's department
		    List<Complaint> complaints = complaintRepo.findByDepartmentDepartmentId(
		            department.getDepartmentId());

		    // 4. Convert Complaint entity into ComplaintDto
		    return complaints.stream()
		            .map(complaint -> {
		                ComplaintDto complaintDto = mapper.map(complaint, ComplaintDto.class);

		                complaintDto.setCitizenId(complaint.getCitizen().getUserId());
		                complaintDto.setCitizenName(complaint.getCitizen().getName());

		                return complaintDto;
		            })
		            .toList();
		}
//---------------------------------------getCitizenComplaints----------------
		
		@Override
		public List<ComplaintDto> getCitizenComplaints(@PathVariable Integer userId) {

		    List<Complaint> complaints = complaintRepo.findByCitizenUserId(userId);

		    List<ComplaintDto> complaintDtos = complaints.stream()
		            .map(complaint -> { ComplaintDto complaintDto =  mapper.map(complaint, ComplaintDto.class);

		                complaintDto.setCitizenId(complaint.getCitizen().getUserId());
		                complaintDto.setCitizenName(complaint.getCitizen().getName());

		                return complaintDto;
		            }) .toList();

		    return complaintDtos;
		}
//-------------------------------------------cancelComplaint----------------------
		@Override
		public void cancelComplaint(@PathVariable Integer complaintId,@PathVariable Integer userId) {

		    Complaint complaint = complaintRepo.findById(complaintId)
		            .orElseThrow(() -> new UserException("Complaint not found", HttpStatus.NOT_FOUND));

		    if (complaint.getCitizen().getUserId() != userId) {
		        throw new UserException( "You cannot cancel another citizen's complaint", HttpStatus.FORBIDDEN);
		    }

		    if (complaint.getStatus() != ComplaintStatus.SUBMITTED &&
		            complaint.getStatus() != ComplaintStatus.UNDER_REVIEW) {

		        throw new UserException( "Complaint cannot be cancelled after assignment", HttpStatus.BAD_REQUEST);
		    }

		    complaint.setStatus(ComplaintStatus.CANCELLED);

		    complaintRepo.save(complaint);
		}

//--------------------------------------getPriority------------------
		
		private Priority getPriority(@RequestBody ComplaintCategory category) {

		    switch (category) {

		        case WATER_SUPPLY:
		        case ELECTRICITY:
		        case DRAINAGE:
		            return Priority.HIGH;

		        case ROAD_DAMAGE:
		        case GARBAGE:
		        case TRAFFIC:
		            return Priority.MEDIUM;

		        default:
		            return Priority.LOW;
		    }
		}

  //--------------------------updateComplaintStatus------------------------
		@Transactional
		@Override
		public ComplaintDto updateComplaintStatus(@PathVariable Integer complaintId,@RequestBody ComplaintStatus status,
		     @PathVariable Integer officerId) {

		    Complaint complaint = complaintRepo.findById(complaintId)
		            .orElseThrow(() -> new UserException(
		                    "Complaint Not Found", HttpStatus.NOT_FOUND));

		    // Check whether complaint belongs to this officer
		    if (complaint.getAssignedOfficer() == null ||
		            complaint.getAssignedOfficer().getUserId()!=(officerId)) {

		        throw new UserException(
		                "You are not authorized to update this complaint",
		                HttpStatus.FORBIDDEN);
		    }

		    // Validate status transition
		    if (complaint.getStatus() == ComplaintStatus.ASSIGNED &&
		            status != ComplaintStatus.IN_PROGRESS) {

		        throw new UserException(
		                "Assigned complaint can only move to IN_PROGRESS",
		                HttpStatus.BAD_REQUEST);
		    }

		    if (complaint.getStatus() == ComplaintStatus.IN_PROGRESS &&
		            status != ComplaintStatus.RESOLVED) {

		        throw new UserException(
		                "In-progress complaint can only move to RESOLVED",
		                HttpStatus.BAD_REQUEST);
		    }

		    if (complaint.getStatus() != ComplaintStatus.ASSIGNED &&
		            complaint.getStatus() != ComplaintStatus.IN_PROGRESS) {

		        throw new UserException(
		                "Complaint cannot be updated in its current status",
		                HttpStatus.BAD_REQUEST);
		    }

		    ComplaintStatus previousStatus = complaint.getStatus();

		    complaint.setStatus(status);

		    Complaint updatedComplaint = complaintRepo.save(complaint);

		    saveComplaintHistory(
		            updatedComplaint,
		            previousStatus,
		            status,
		            "Complaint status updated",
		            userRepo.findById(officerId).get().getEmail());
		    
		    ComplaintDto complaintDto = mapper.map(updatedComplaint, ComplaintDto.class);

		    complaintDto.setCitizenId(updatedComplaint.getCitizen().getUserId());
		    complaintDto.setCitizenName(updatedComplaint.getCitizen().getName());

		    return complaintDto;
		}
		
//-----------------------------------assignComplaint----------------------
		@Transactional
		@Override
		public ComplaintDto assignComplaint(@PathVariable Integer complaintId,@RequestBody ComplaintAssignmentRequest request,
		@RequestBody String managerEmail) {

		    // Get complaint
		    Complaint complaint = complaintRepo.findById(complaintId)
		            .orElseThrow(() -> new UserException("Complaint Not Found", HttpStatus.NOT_FOUND));

		    // Get logged-in Department Manager
		    Users manager = userRepo.findByEmail(managerEmail);

		    if (manager == null || manager.getRole()!= Role.DEPARTMENT_MANAGER) {
		        throw new UserException("Invalid Department Manager", HttpStatus.FORBIDDEN);
		    }

		    // Get department
		    Department department = departmentRepo.findById(request.getDepartmentId())
		            .orElseThrow(() -> new UserException("Department Not Found", HttpStatus.NOT_FOUND));

		    // Check manager's department
		    if (manager.getDepartment() == null ||
		            !manager.getDepartment().getDepartmentId()
		                    .equals(department.getDepartmentId())) {

		        throw new UserException(
		                "You cannot assign complaints to another department",
		                HttpStatus.FORBIDDEN);
		    }

		    // Get officer
		    Users officer = userRepo.findById(request.getOfficerId())
		            .orElseThrow(() -> new UserException(
		                    "Officer Not Found", HttpStatus.NOT_FOUND));

		    // Check officer role
		    if (officer.getRole() != Role.OFFICER) {
		        throw new UserException(
		                "Selected user is not an Officer", HttpStatus.BAD_REQUEST);
		    }

		    // Check officer department
		    if (officer.getDepartment() == null ||
		            !officer.getDepartment().getDepartmentId()
		                    .equals(department.getDepartmentId())) {

		        throw new UserException(
		                "Officer does not belong to this department",
		                HttpStatus.BAD_REQUEST);
		    }

		    // Check complaint status
		    if (complaint.getStatus() != ComplaintStatus.SUBMITTED &&
		            complaint.getStatus() != ComplaintStatus.UNDER_REVIEW) {

		        throw new UserException(
		                "Complaint cannot be assigned in its current status",
		                HttpStatus.BAD_REQUEST);
		    }

		    // Assign complaint
		    ComplaintStatus previousStatus = complaint.getStatus();

		    complaint.setDepartment(department);
		    complaint.setAssignedOfficer(officer);
		    complaint.setStatus(ComplaintStatus.ASSIGNED);

		    Complaint savedComplaint = complaintRepo.save(complaint);

		   saveComplaintHistory(savedComplaint,
				   previousStatus,
				   ComplaintStatus.ASSIGNED,
				   "Complaint assigned to officer",managerEmail);
		    
		    ComplaintDto complaintDto = mapper.map(savedComplaint, ComplaintDto.class);

		    complaintDto.setCitizenId(savedComplaint.getCitizen().getUserId());
		    complaintDto.setCitizenName(savedComplaint.getCitizen().getName());

		    return complaintDto;
		}
		
//--------------------------------getOfficerComplaints----------------------------

		@Override
		public List<ComplaintDto> getOfficerComplaints(Integer officerId) {

		    Users officer = userRepo.findById(officerId)
		            .orElseThrow(() -> new UserException(
		                    "Officer Not Found", HttpStatus.NOT_FOUND));

		    if (officer.getRole() != Role.OFFICER) {
		        throw new UserException(
		                "User is not an Officer", HttpStatus.BAD_REQUEST);
		    }

		    List<Complaint> complaints =
		            complaintRepo.findByAssignedOfficerUserId(officerId);

		    List<ComplaintDto> complaintDtos = complaints.stream()
		            .map(complaint -> {
		                ComplaintDto complaintDto = mapper.map(complaint, ComplaintDto.class);

		                complaintDto.setCitizenId(complaint.getCitizen().getUserId());
		                complaintDto.setCitizenName(complaint.getCitizen().getName());

		                return complaintDto;
		            })
		            .toList();

		    return complaintDtos;
		}
		
		private void saveComplaintHistory(
		        Complaint complaint,
		        ComplaintStatus previousStatus,
		        ComplaintStatus newStatus,
		        String remarks,
		        String updatedBy) {

		    ComplaintHistory history = new ComplaintHistory();

		    history.setComplaint(complaint);
		    history.setPreviousStatus(previousStatus);
		    history.setNewStatus(newStatus);
		    history.setRemarks(remarks);
		    history.setUpdatedBy(updatedBy);
		    history.setUpdatedAt(LocalDateTime.now());

		    historyRepo.save(history);
		}
}
