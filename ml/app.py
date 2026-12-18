import joblib
from fastapi import FastAPI
from pydantic import BaseModel

models = joblib.load("models.joblib")
app = FastAPI(title="Support Inbox ML")

TOPIC_AUTO_ABOVE = 0.4  # on test data: ~38% of tickets, ~82% correct

class Ticket(BaseModel):
    subject: str = ""
    body: str


def predict(model, text):
    probs = model.predict_proba([text])[0]
    best = probs.argmax()
    return {
        "label": str(model.classes_[best]),
        "confidence": round(float(probs[best]), 3),
    }


@app.post("/predict")
def classify(ticket: Ticket):
    text = f"{ticket.subject} {ticket.body}"
    topic = predict(models["queue"], text)
    urgency = predict(models["priority"], text)
    return {
        "topic": topic,
        "urgency": urgency,  # a suggestion only, about 58% accurate overall
        "auto_routed": topic["confidence"] >= TOPIC_AUTO_ABOVE,
    }