package in.pavi.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class AccountActivationToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer tokenId;

    private String token;

    private LocalDateTime expiryDate;

    private boolean used;

    @OneToOne
    @JoinColumn(name = "user_id")
    private Users user;
}