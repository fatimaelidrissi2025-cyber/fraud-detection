def feature_engineering_train(data):
    import pandas as pd
    import numpy as np


    df = data.copy()
    df.columns = df.columns.str.strip()

    # ===== DROP
    df = df.drop(columns=[c for c in ["INPUT_TYPE"] if c in df.columns])

    # ===== ONE HOT
    cols_replace = ["SECURITY_USAGE", "DESTINATION"]
    df[cols_replace] = df[cols_replace].replace("none", np.nan)

    one_hot_cols = [
        "TRANSACTION_TYPE", "TRANSACTION_ORIGIN", "STATUS_WALLET",
        "SECURITY_USAGE", "DATA_USAGE", "CONDITION", "DESTINATION"
    ]
    df = pd.get_dummies(df, columns=one_hot_cols, drop_first=True)

    # ===== FREQUENCY ENCODING
    freq_maps = {}

    for col in ["PROCESSING_CODE", "TRANSACTION_ENTITY", "ACQUIRING_COUNTRY", "BUSINESS_TYPE"]:
        freq = df[col].value_counts()
        df[col + "_freq"] = df[col].map(freq)
        freq_maps[col] = freq
        df = df.drop(columns=[col])

    # ===== DATES
    df["TRANSACTION_DATE"] = pd.to_datetime(df["TRANSACTION_DATE"], errors="coerce")
    df["STATUS_DATE"] = pd.to_datetime(df["STATUS_DATE"], errors="coerce")

    df["TRANSACTION_AMOUNT"] = (
        df["TRANSACTION_AMOUNT"].astype(str).str.replace(",", ".").astype(float)
    )

    # ===== TIME FEATURES
    df["hour"] = df["TRANSACTION_DATE"].dt.hour
    df["day"] = df["TRANSACTION_DATE"].dt.day
    df["month"] = df["TRANSACTION_DATE"].dt.month
    df["day_of_week"] = df["TRANSACTION_DATE"].dt.dayofweek
    df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)
    df["is_night"] = ((df["hour"] >= 1) & (df["hour"] <= 6)).astype(int)

    # ===== WALLET
    wallet_stats = df.groupby("ACCOUNT_IDENTIFIER")["TRANSACTION_AMOUNT"].agg(["count","mean","std"])

    df["tx_count_wallet"] = df.groupby("ACCOUNT_IDENTIFIER")["TRANSACTION_AMOUNT"].transform("count")
    df["avg_amount_wallet"] = df.groupby("ACCOUNT_IDENTIFIER")["TRANSACTION_AMOUNT"].transform("mean")
    df["std_amount_wallet"] = df.groupby("ACCOUNT_IDENTIFIER")["TRANSACTION_AMOUNT"].transform("std")

    df["amount_vs_avg"] = df["TRANSACTION_AMOUNT"] / (df["avg_amount_wallet"] + 1)

    # ===== STATUS
    df["days_since_status"] = (df["TRANSACTION_DATE"] - df["STATUS_DATE"]).dt.days
    df["status_anomaly"] = (df["days_since_status"] >= 0).astype(int)

    df.loc[(df["status_anomaly"] == 1) & (df["STATUS"] == "N"), "status_anomaly"] = 0

    # ===== LOG
    df["amount_log"] = np.log1p(df["TRANSACTION_AMOUNT"])

    df = df[df["TRANSACTION_AMOUNT"] >= 0]

    df = df.fillna(0)

    # ===== DROP IDS
    df = df.drop(columns=[c for c in ["ACCOUNT_IDENTIFIER","ACCOUNT_NUMBER","LINE_NUMBER"] if c in df.columns])

    # ===== DROP RAW
    df = df.drop(columns=["TRANSACTION_DATE","STATUS_DATE","TRANSACTION_AMOUNT","days_since_status"], errors="ignore")

    return df, wallet_stats, freq_maps
def train_model_pipeline(data):
    import pandas as pd
    import numpy as np
    from sklearn.model_selection import train_test_split
    from sklearn.preprocessing import StandardScaler
    from sklearn.decomposition import PCA
    from xgboost import XGBClassifier

    df, wallet_stats, freq_maps = feature_engineering_train(data)
    data = data[data["TRANSACTION_AMOUNT"] >= 0]
    data = data.fillna(0)
    y = data["IS_FRAUD"].astype(int)
    # ✅ nettoyage global (UNE SEULE FOIS)
    print(len(y))

    # ===== Z
    D = df.copy()

    bool_cols = D.select_dtypes(include=['bool']).columns
    D[bool_cols] = D[bool_cols].astype(int)

    D = D.fillna(D.select_dtypes(include=[np.number]).mean())

    D_num = D.select_dtypes(include=['int64','float64'])

    scaler = StandardScaler()
    Z = scaler.fit_transform(D_num)
    Z = pd.DataFrame(Z, columns=D_num.columns)
    print(len(Z))

    cols = Z.columns.tolist()

    # ===== SPLIT
    X_train, X_test, y_train, y_test = train_test_split(
        Z, y, test_size=0.2, stratify=y, random_state=42
    )

    # ===== PCA
    pca = PCA(n_components=0.80)
    X_train_pca = pca.fit_transform(X_train)
    X_test_pca = pca.transform(X_test)

    # ===== SCALE POS WEIGHT
    nb_fraude = y_train.sum()
    nb_non_fraude = len(y_train) - nb_fraude
    scale_pos_weight = nb_non_fraude / (nb_fraude + 1e-6)

    # ===== MODEL
    model = XGBClassifier(
        n_estimators=300,
        max_depth=6,
        learning_rate=0.05,
        scale_pos_weight=scale_pos_weight,
        random_state=42
    )

    model.fit(X_train_pca, y_train)
    train_columns = df.columns.tolist()
    threshold = 0.01#model.predict_proba(X_test_pca)[:,1].mean()

    return model, pca, scaler, threshold, cols, wallet_stats, freq_maps, train_columns
def feature_engineering_test(tx, wallet_stats, freq_maps, train_columns):
    import pandas as pd
    import numpy as np

    df = pd.DataFrame([tx])

    # ===== SAME ONE HOT STRUCTURE
    df = pd.get_dummies(df)

    # ===== FREQUENCY
    for col, freq in freq_maps.items():
        if col in tx:
            df[col + "_freq"] = freq.get(tx[col], 0)

    # ===== DATES
    df["TRANSACTION_DATE"] = pd.to_datetime(df["TRANSACTION_DATE"])
    df["STATUS_DATE"] = pd.to_datetime(df["STATUS_DATE"])

    df["hour"] = df["TRANSACTION_DATE"].dt.hour
    df["day"] = df["TRANSACTION_DATE"].dt.day
    df["month"] = df["TRANSACTION_DATE"].dt.month
    df["day_of_week"] = df["TRANSACTION_DATE"].dt.dayofweek
    df["is_weekend"] = (df["day_of_week"] >= 5).astype(int)
    df["is_night"] = ((df["hour"] >= 1) & (df["hour"] <= 6)).astype(int)

    # ===== WALLET
    acc = tx["ACCOUNT_IDENTIFIER"]

    if acc in wallet_stats.index:
        df["tx_count_wallet"] = wallet_stats.loc[acc, "count"]
        df["avg_amount_wallet"] = wallet_stats.loc[acc, "mean"]
        df["std_amount_wallet"] = wallet_stats.loc[acc, "std"]
    else:
        df["tx_count_wallet"] = 1
        df["avg_amount_wallet"] = wallet_stats["mean"].mean()
        df["std_amount_wallet"] = wallet_stats["std"].mean()

    df["amount_vs_avg"] = tx["TRANSACTION_AMOUNT"] / (df["avg_amount_wallet"] + 1)
    df["amount_log"] = np.log1p(tx["TRANSACTION_AMOUNT"])

    # 🔥 ALIGNEMENT AVEC TRAIN
    df = df.reindex(columns=train_columns, fill_value=0)

    # nettoyage
    df = df.replace([np.inf, -np.inf], 0).fillna(0)

    return df
def predict_new_transaction(tx, model, pca, scaler, threshold, cols, wallet_stats, freq_maps,train_columns):
    import numpy as np

    df = feature_engineering_test(tx, wallet_stats, freq_maps, train_columns)

    df = df.reindex(columns=cols, fill_value=0)

    df = df.fillna(df.mean(numeric_only=True)).astype(float)

    X_scaled = scaler.transform(df)

    X_scaled = pd.DataFrame(X_scaled, columns=cols)  # 🔥 IMPORTANT

    X_pca = pca.transform(X_scaled)

    proba = model.predict_proba(X_pca)[0,1]
    pred = int(proba > threshold)

    return proba, pred

if __name__ == "__main__":
    import pandas as pd
    import random
    import time
    from datetime import datetime, timedelta
    import psycopg2


    def save_transaction(tx, score, pred):
        conn = psycopg2.connect(
            dbname="appfraud",
            user="postgres",
            password="postfatima",
            host="localhost",
            port="5432"
        )

        cur = conn.cursor()

        query = """
        INSERT INTO transactions_ml (
            transaction_amount, status, transaction_type,
            account_identifier, destination,
            transaction_date, status_date,
            acquiring_country, security_usage,
            business_type, transaction_entity,
            seuil, input_type, mcc,
            processing_code, condition,
            account_number, transaction_origin,
            status_wallet, data_usage, line_number,
            fraud_score, ml_prediction, review_status
        )
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
        """

        cur.execute(query, (
            tx["TRANSACTION_AMOUNT"],
            tx["STATUS"],
            tx["TRANSACTION_TYPE"],
            tx["ACCOUNT_IDENTIFIER"],
            tx["DESTINATION"],
            tx["TRANSACTION_DATE"],
            tx["STATUS_DATE"],
            tx["ACQUIRING_COUNTRY"],
            tx["SECURITY_USAGE"],
            tx["BUSINESS_TYPE"],
            tx["TRANSACTION_ENTITY"],
            tx["SEUIL"],
            tx["INPUT_TYPE"],
            tx["MCC"],
            tx["PROCESSING_CODE"],
            tx["CONDITION"],
            tx["ACCOUNT_NUMBER"],
            tx["TRANSACTION_ORIGIN"],
            tx["STATUS_WALLET"],
            tx["DATA_USAGE"],
            tx["LINE_NUMBER"],
            float(score),
            int(pred),
            "UNDER_REVIEW"
        ))

        conn.commit()
        cur.close()
        conn.close()
    # =========================
    # 📂 LOAD DATA
    # =========================
    data = pd.read_excel(r"C:/Users/dell/Desktop/PFE/resultat_D.xlsx")

    print("✅ Data chargée :", data.shape)

    # =========================
    # 🤖 TRAIN MODEL (UNE SEULE FOIS)
    # =========================
    model, pca, scaler, threshold, cols, wallet_stats, freq_maps, train_columns = train_model_pipeline(data)
    print("✅ Modèle entraîné")
    print("Threshold:", threshold)

    # =========================
    # 🔥 GENERATE TRANSACTION
    # =========================
    def generate_transaction():
        import random
        from datetime import datetime, timedelta

        # 🔥 on prend des patterns extrêmes (anomalies fortes)

        return {
            # 💰 montant très élevé (déviation forte)
            "TRANSACTION_AMOUNT": float(random.uniform(10000, 50000)),

            # ❌ incohérence statut
               # ✅ STATUS RANDOM
        "STATUS": random.choice([
            "APPROVED",
            "SYSTEM FAULT",
            "REVERSED",
            "NO SUFFICIENT FUNDS",
            "INCORRECT PIN",
            "EXCEEDS WITHDRAWAL LIMIT",
            "UNKNOWN CARD"
        ]),

            "TRANSACTION_TYPE": random.choice(["C", "D"]),

            # 🔥 compte inhabituel (rare dans dataset)
            "ACCOUNT_IDENTIFIER": str(random.randint(10 ** 15, (10 ** 16) - 1)),
            # 🔥 destination suspecte
            "DESTINATION": random.choice(["X", "UNKNOWN", "S"]),
            "SEUIL": 21,  # ✅ FIX ICI
            "INPUT_TYPE": "wallet",
            "MCC": str(random.randint(1000, 9999)),
            # 🔥 transaction récente MAIS statut ancien (anomalie)
            "TRANSACTION_DATE": datetime.now() - timedelta(minutes=random.randint(0, 5000)),
            "STATUS_DATE": datetime.now() - timedelta(days=random.randint(60, 200)),

            # 🔥 pays à risque / rare
            "ACQUIRING_COUNTRY": random.choice(["UNKNOWN", "RISK", "OFFSHORE"]),

            # 🔥 sécurité faible
            "SECURITY_USAGE": random.choice(["NONE", "WEAK"]),

            "BUSINESS_TYPE": "online",

            # 🔥 entity rare
            "TRANSACTION_ENTITY": str(random.randint(1, 50)),

            # 🔥 processing code rare
            "PROCESSING_CODE": str(random.randint(1, 5)),

            "CONDITION": "contactless",

            "ACCOUNT_NUMBER": str(random.randint(100000, 999999)),

            # 🔥 origine suspecte
            "TRANSACTION_ORIGIN": random.choice(["UNKNOWN", "B", "M"]),

            "STATUS_WALLET": "N",
            "DATA_USAGE": random.choice(["card", "wallet", "internet", "chip"]),
            "LINE_NUMBER": "1",

        }


    import requests


    def notify_backend(tx, prob, pred):
        url = "http://localhost:8080/api/transactions/notify"

        data = {
            "amount": tx["TRANSACTION_AMOUNT"],
            "status": tx["STATUS"],
            "accountIdentifier": tx["ACCOUNT_IDENTIFIER"],
            "mlPrediction": int(pred),  # ✅ CORRECT
            "fraud_score": float(prob * 100),  # ✅ BONUS
            "review_status": "UNDER_REVIEW",
            "createdAt": str(tx["TRANSACTION_DATE"])
        }
        try:
            requests.post(url, json=data)
        except:
            pass
    # =========================
    # 🔁 LOOP TEST
    # =========================
    i = 1

    while True:
        tx = generate_transaction()

        prob, pred = predict_new_transaction(
            tx, model, pca, scaler, threshold, cols, wallet_stats, freq_maps,train_columns
        )

        print("\n==============================")
        print("🔹 Transaction", i)
        print("Amount:", tx["TRANSACTION_AMOUNT"])
        print("Account:", tx["ACCOUNT_IDENTIFIER"])
        print("Probabilité fraude:", prob)

        if pred == 1:
            print("🚨 FRAUDE")
        else:
            print("✅ NORMAL")

        # 🔥 SAVE TO POSTGRESQL
        save_transaction(tx, prob, pred)
        notify_backend(tx, prob, pred)  # 🔥 ICI
        i += 1
        time.sleep(3)