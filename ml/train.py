import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.dummy import DummyClassifier

df = pd.read_csv("data/dataset-tickets-multi-lang-4-20k.csv")
df = df[df["language"] == "en"].copy()
df["text"] = df["subject"].fillna("") + " " + df["body"].fillna("")
df = df[df["text"].str.strip() != ""]

GROUPS = {
    "Technical Support": "Technical",
    "IT Support": "Technical",
    "Product Support": "Technical",
    "Billing and Payments": "Billing",
    "Service Outages and Maintenance": "Outage",
    "Returns and Exchanges": "Returns",
    "Sales and Pre-Sales": "Sales",
    "Customer Service": "General",
    "General Inquiry": "General",
    "Human Resources": "HR",
}
df["queue"] = df["queue"].map(GROUPS)

models = {}
for target in ["queue", "priority"]:
    data = df.dropna(subset=[target])

    X_train, X_test, y_train, y_test = train_test_split(
        data["text"], data[target],
        test_size=0.2, random_state=42, stratify=data[target],
    )

    model = make_pipeline(
        TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True),
        LogisticRegression(max_iter=1000, class_weight="balanced"),
    )

    model.fit(X_train, y_train)
    base = DummyClassifier(strategy="most_frequent").fit(X_train, y_train)
    print(f"Baseline (always the most common) accuracy: {base.score(X_test, y_test):.2f}")
    print(f"\n=== {target} ===")
    print(classification_report(y_test, model.predict(X_test)))
    
    conf = model.predict_proba(X_test).max(axis=1)
    correct = model.predict(X_test) == y_test.values
    for t in [0.3, 0.4, 0.5, 0.6, 0.7]:
        keep = conf >= t
        if keep.sum() == 0:
            continue
        print(f"confidence >= {t}: handles {keep.mean():.0%} of tickets, "
              f"{correct[keep].mean():.0%} correct")
    models[target] = model

joblib.dump(models, "models.joblib")
print("Saved models.joblib")