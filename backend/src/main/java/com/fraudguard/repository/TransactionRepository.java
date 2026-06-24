package com.fraudguard.repository;

import com.fraudguard.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.time.LocalDateTime;
import java.util.List;

@Repository




public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findTop5ByOrderByCreatedAtDesc();
    List<Transaction> findByMlPrediction(Integer mlPrediction);
    @Query("""
    SELECT t.dataUsage, COUNT(t)
    FROM Transaction t
    WHERE t.mlPrediction = 1
    GROUP BY t.dataUsage
    """)
    List<Object[]> countFraudByCategory();


    Page<Transaction> findByAccountIdentifierContaining(
            String search,
            Pageable pageable
    );
    @Query("""
SELECT t FROM Transaction t
WHERE CAST(t.accountIdentifier AS string) LIKE %:search%
""")
    Page<Transaction> searchTransactions(
            @Param("search") String search,
            Pageable pageable
    );

    Page<Transaction> findByMlPrediction(
            Integer mlPrediction,
            Pageable pageable
    );
}