package in.pavi.service;

import java.util.List;

import in.pavi.dto.ComplaintHistoryDto;

public interface IComplaintHistoryService {

    List<ComplaintHistoryDto> getComplaintHistory(Integer complaintId);

}