
package in.pavi.exception;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(UserException.class)
    public ResponseEntity<Map<String, String>> handleUserException(
            UserException exception) {

        Map<String, String> response = new HashMap<>();

        response.put("message", exception.getMessage());
        response.put("status", "error");

        return new ResponseEntity<>(
                response,
                exception.getStatus()
        );
    }
}
