package in.pavi.service;

import java.util.List;

import in.pavi.dto.OfficerDto;
import in.pavi.request.OfficerRequest;

public interface IOfficerService {

    OfficerDto addOfficer(OfficerRequest request);
    
    OfficerDto addOfficerByManager(OfficerRequest request, String managerEmail);
    
    List<OfficerDto> getOfficersByManager(String managerEmail);

    List<OfficerDto> getAllOfficers();

    OfficerDto getOfficerById(Integer officerId);

    OfficerDto updateOfficer(Integer officerId, OfficerRequest request);

    void deleteOfficer(Integer officerId);

}