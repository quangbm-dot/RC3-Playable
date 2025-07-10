import whisper
import json

model = whisper.load_model("base")
result = model.transcribe("test.mp3")

with open("transcript.json", "w", encoding="utf-8") as f:
    json.dump(result, f, ensure_ascii=False, indent=2)

print("✅ Transcript saved to transcript.json")