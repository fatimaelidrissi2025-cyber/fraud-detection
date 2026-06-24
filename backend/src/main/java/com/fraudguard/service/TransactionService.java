package com.fraudguard.service;
import jakarta.annotation.PostConstruct;
import org.springframework.transaction.annotation.Transactional;
import com.fraudguard.model.Transaction;
import com.fraudguard.dto.FraudGuardDto;
import com.fraudguard.model.Transaction;
import com.fraudguard.repository.TransactionRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository repository;

    // 🔹 toutes les transactions
    public List<FraudGuardDto.TransactionDto> getAllTransactions() {

        return repository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // 🔹 seulement 5 dernières
    public List<FraudGuardDto.TransactionDto> getLast5Transactions() {

        return repository.findTop5ByOrderByCreatedAtDesc()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // 🔹 total
    public long countTransactions() {
        return repository.count();
    }

    private FraudGuardDto.TransactionDto mapToDto(Transaction t) {

        return FraudGuardDto.TransactionDto.builder()
                .id(t.getId())
                .amount(t.getAmount() != null ? BigDecimal.valueOf(t.getAmount()) : null)
                .status(t.getStatus())
                .accountIdentifier(t.getAccountIdentifier())
                .mlPrediction(t.getMlPrediction())
                .review_status(t.getReview_status())
                // 🔥 LOGIQUE INTELLIGENTE ICI
                .fraud_score(t.getFraudScore())
                .createdAt(t.getCreatedAt())
                .build();
    }

    public void updateReviewStatus(Long id, String reviewStatus) {

        Transaction t = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Transaction not found"));

        // Mise à jour du statut review
        t.setReview_status(reviewStatus);

        // Mise à jour de la prédiction ML selon l'action humaine
        if ("FRAUD".equals(reviewStatus)) {

            t.setMlPrediction(1);

        } else if ("FALSE_POSITIVE".equals(reviewStatus)) {

            t.setMlPrediction(0);

        } else if ("UNDER_REVIEW".equals(reviewStatus)) {

            t.setMlPrediction(1);
        }

        repository.save(t);
    }
    public List<FraudGuardDto.TransactionDto> getFraudTransactions() {

        return repository.findByMlPrediction(1) // 🔥 ICI
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public Page<FraudGuardDto.TransactionDto> getFraudHistory(
            int page,
            int size
    ) {

        Pageable pageable =
                PageRequest.of(page, size);

        return repository
                .findByMlPrediction(1, pageable)
                .map(this::mapToDto);
    }
    private boolean computeIsFraud(Transaction t) {

        // 🔥 cas 1 : ML dit fraude + humain confirme
        if (t.getMlPrediction() != null
                && t.getMlPrediction() == 1
                && "CONFIRMED_FRAUD".equals(t.getAction())) {
            return true;
        }

        // 🔥 cas 2 : humain marque fraude même si ML pas sûr
        if ("CONFIRMED_FRAUD".equals(t.getAction())) {
            return true;
        }

        return false;
    }
    public List<Object[]> getFraudByCategory() {
        return repository.countFraudByCategory();
    }
    public Page<FraudGuardDto.TransactionDto> getTransactionsPaginated(
            int page,
            int size,
            String search
    ) {

        Pageable pageable =
                PageRequest.of(page, size);

        Page<Transaction> transactions;

        if (search == null || search.isEmpty()) {

            transactions =
                    repository.findAll(pageable);

        } else {

            transactions =
                    repository.searchTransactions(
                            search,
                            pageable
                    );
        }

        return transactions.map(this::mapToDto);
    }


    @PostConstruct
    @Transactional
    public void autoFixSafeTransactions() {
        List<Transaction> list = repository.findAll()
                .stream()
                .filter(t -> t.getMlPrediction() != null
                        && t.getMlPrediction() == 0
                        && "UNDER_REVIEW".equals(t.getReview_status()))
                .toList();

        for (Transaction t : list) {
            t.setReview_status("NORMAL");
        }

        repository.saveAll(list);

        System.out.println("✅ Auto-fix executed at startup");
    }
}
