"""Servidor de ejemplo para el motor "Modelo abierto propio" (MusicGen vía transformers).
Requiere GPU para velocidad razonable:
    pip install fastapi uvicorn transformers torch scipy
    uvicorn app:app --host 0.0.0.0 --port 8000
Para letras con voz usa un modelo como ACE-Step y adapta generate() manteniendo el mismo contrato.
"""
import io
import scipy.io.wavfile as wavfile
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from pydantic import BaseModel
from transformers import AutoProcessor, MusicgenForConditionalGeneration

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
processor = AutoProcessor.from_pretrained("facebook/musicgen-small")
model = MusicgenForConditionalGeneration.from_pretrained("facebook/musicgen-small")


class Req(BaseModel):
    prompt: str = ""
    style: str = ""
    lyrics: str = ""
    duration: int = 30
    seed: int = 0


@app.post("/generate")
def generate(req: Req):
    text = f"{req.style}. {req.prompt}".strip()
    inputs = processor(text=[text], padding=True, return_tensors="pt")
    tokens = min(int(req.duration * 50), 1500)  # ~50 tokens por segundo
    audio = model.generate(**inputs, max_new_tokens=tokens, do_sample=True)
    buf = io.BytesIO()
    wavfile.write(buf, model.config.audio_encoder.sampling_rate, audio[0, 0].cpu().numpy())
    return Response(buf.getvalue(), media_type="audio/wav")
