package in.pavi.serviceImpl;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.PathVariable;

import in.pavi.dto.ComplaintHistoryDto;
import in.pavi.entity.Complaint;
import in.pavi.entity.ComplaintHistory;
import in.pavi.exception.UserException;
import in.pavi.repo.ComplaintHistoryRepo;
import in.pavi.repo.ComplaintRepo;
import in.pavi.service.IComplaintHistoryService;

@Service
public class ComplaintHistoryServiceImple implements IComplaintHistoryService {

    @Autowired
    private ComplaintHistoryRepo historyRepo;

    @Autowired
    private ComplaintRepo complaintRepo;

    @Autowired
    private ModelMapper mapper;
    
//---------------------------------getComplaintHistory---------------------
    
    @Override
    public List<ComplaintHistoryDto> getComplaintHistory(@PathVariable Integer complaintId) {

        Complaint complaint = complaintRepo.findById(complaintId)
                .orElseThrow(() -> new UserException(
                        "Complaint Not Found", HttpStatus.NOT_FOUND));

        List<ComplaintHistory> histories =
        		historyRepo.findByComplaintComplaintId(complaint.getComplaintId());

        List<ComplaintHistoryDto> historyDtos = histories.stream()
                .map(history -> {
                    ComplaintHistoryDto historyDto =
                            mapper.map(history, ComplaintHistoryDto.class);

                    historyDto.setComplaintId(complaintId);

                    return historyDto;
                })
                .toList();

        return historyDtos;
    }
}