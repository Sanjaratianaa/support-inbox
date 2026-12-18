import pandas as pd

df = pd.read_csv("data/dataset-tickets-multi-lang-4-20k.csv")
df = df[df["language"] == "en"]

print(df.shape)
print(df.columns.tolist())
print(df["queue"].value_counts())
print(df["priority"].value_counts())