package in.pavi.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import in.pavi.entity.AccountActivationToken;

@Repository
public interface AccountActivationTokenRepo
        extends JpaRepository<AccountActivationToken, Integer> {

    Optional<AccountActivationToken> findByToken(String token);
}