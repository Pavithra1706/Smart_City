
package in.pavi.service;

import java.util.Map;

import org.springframework.web.multipart.MultipartFile;

public interface ICloudinaryService {

    Map uploadFile(MultipartFile file);

    boolean deleteFile(String publicId);
}
