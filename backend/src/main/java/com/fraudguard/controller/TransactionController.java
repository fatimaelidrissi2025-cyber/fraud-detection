package com.fraudguard.controller;

import com.fraudguard.dto.FraudGuardDto;
import com.fraudguard.model.Transaction;
import com.fraudguard.repository.TransactionRepository;
import com.fraudguard.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.data.domain.Page;
@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
@CrossOrigin
public class TransactionController {

    private final TransactionService transactionService;
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @PostMapping("/notify")
    public void notifyNewTransaction(@RequestBody FraudGuardDto.TransactionDto dto) {
        messagingTemplate.convertAndSend("/topic/transactions", dto);
    }
    @GetMapping("/fraud-category")
    public List<Object[]> getFraudByCategory() {
        return transactionService.getFraudByCategory();
    }
    // 🔹 toutes les transactions
    @GetMapping
    public List<FraudGuardDto.TransactionDto> getTransactions() {
        return transactionService.getAllTransactions();
    }

    // 🔹 5 dernières transactions
    @GetMapping("/recent")
    public List<FraudGuardDto.TransactionDto> getRecentTransactions() {
        return transactionService.getLast5Transactions();
    }

    // 🔹 total
    @GetMapping("/count")
    public long getTotalTransactions() {
        return transactionService.countTransactions();
    }

    // 🔥 UPDATE STATUS
    @PutMapping("/{id}/review-status")
    public ResponseEntity<Void> updateReviewStatus(
            @PathVariable Long id,
            @RequestBody String status
    ) {

        transactionService.updateReviewStatus(id, status);

        return ResponseEntity.ok().build();
    }

    @GetMapping("/fraud")
    public List<FraudGuardDto.TransactionDto> getFraudTransactions() {
        return transactionService.getFraudTransactions();
    }
    @GetMapping("/history")
    public Page<FraudGuardDto.TransactionDto> getHistory(

            @RequestParam(defaultValue = "0") int page,

            @RequestParam(defaultValue = "10") int size
    ) {

        return transactionService
                .getFraudHistory(page, size);
    }
    @GetMapping("/paginated")
    public Page<FraudGuardDto.TransactionDto> getPaginatedTransactions(

            @RequestParam(defaultValue = "0") int page,

            @RequestParam(defaultValue = "20") int size,

            @RequestParam(defaultValue = "") String search
    ) {

        return transactionService
                .getTransactionsPaginated(
                        page,
                        size,
                        search
                );
    }
}