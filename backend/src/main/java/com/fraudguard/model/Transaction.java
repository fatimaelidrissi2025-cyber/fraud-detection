package com.fraudguard.model;

import jakarta.persistence.*;

@Entity
@Table(name = "transactions_ml")   // table existante

public class Transaction {

    @Id
    @Column(name = "id")
    private Long id;

    @Column(name = "transaction_amount")
    private Double amount;

    @Column(name = "status")
    private String status;
    @Column(name = "fraud_score")
    private Double fraudScore;
    @Column(name = "transaction_date")
    private String createdAt;
    @Column(name = "account_identifier")
    private String accountIdentifier;
    @Column(name = "review_status")
    private String review_status;
    @Column(name = "ml_prediction")
    private Integer mlPrediction;

    @Column(name = "action")
    private String action;
    @Column(name = "data_usage")
    private String dataUsage;

    public String getData_usage() {
        return dataUsage;
    }

    public void setData_usage(String data_usage) {
        this.dataUsage = data_usage;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public String getReview_status() {
        return review_status;
    }

    public void setReview_status(String review_status) {
        this.review_status = review_status;
    }
    public Double getFraudScore() {
        return fraudScore;
    }

    public void setFraudScore(Double fraudScore) {
        this.fraudScore = fraudScore;
    }
    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Double getAmount() {
        return amount;
    }

    public void setAmount(Double amount) {
        this.amount = amount;
    }

    public String getStatus() {
        return status;
    }

    public Integer getMlPrediction() {
        return mlPrediction;
    }

    public void setMlPrediction(Integer mlPrediction) {
        this.mlPrediction = mlPrediction;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getAccountIdentifier() {
        return accountIdentifier;
    }

    public void setAccountIdentifier(String accountIdentifier) {
        this.accountIdentifier = accountIdentifier;
    }



    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public void setIsFraud(boolean b) {
    }
}