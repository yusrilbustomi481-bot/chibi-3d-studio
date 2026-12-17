import asyncio
import json
import os
import edge_tts

# Skrip percontohan video perdana kita (Durasi ~35-40 detik)
SCENES = [
    {
        "id": "hook",
        "text": "Pernah mikir kenapa kapal pesiar setinggi gedung dua puluh lantai ini nggak terbalik kena ombak?",
        "emotion": "shock",
        "camera": "dolly_zoom"
    },
    {
        "id": "problem",
        "text": "Secara logika, bangunan tinggi yang bagian atasnya berat pasti gampang banget tumbang.",
        "emotion": "think",
        "camera": "wide_compare"
    },
    {
        "id": "secret",
        "text": "Tapi rahasianya ada di bawah air. Lambung kapal diisi tangki pemberat baja dan air raksasa!",
        "emotion": "amazed",
        "camera": "underwater_cut"
    },
    {
        "id": "payoff",
        "text": "Jadi setiap kali miring, titik berat di bawah langsung menariknya tegak lagi. Persis seperti boneka goyang!",
        "emotion": "happy",
        "camera": "bobble_loop"
    }
]

VOICE = "id-ID-ArdiNeural"  # Suara pria Indonesia yang enerjik & jernih
OUTPUT_DIR = "public/audio"

async def build_voiceover():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    timeline = []
    current_time = 0.0

    for scene in SCENES:
        audio_path = f"{OUTPUT_DIR}/{scene['id']}.mp3"
        communicate = edge_tts.Communicate(scene["text"], VOICE, rate="+8%")
        await communicate.save(audio_path)

        # Estimasi durasi presisi dari ukuran bitrate standar edge-tts (~48kbps)
        file_size = os.path.getsize(audio_path)
        duration = round((file_size * 8) / 48000, 2)

        timeline.append({
            "id": scene["id"],
            "text": scene["text"],
            "emotion": scene["emotion"],
            "camera": scene["camera"],
            "audioFile": f"audio/{scene['id']}.mp3",
            "startTime": round(current_time, 2),
            "duration": duration
        })
        current_time += duration + 0.25  # Jeda napas 0.25 detik antar adegan

    with open(f"{OUTPUT_DIR}/timeline.json", "w", encoding="utf-8") as f:
        json.dump({"totalDuration": round(current_time, 2), "scenes": timeline}, f, indent=2, ensure_ascii=False)

    print("Berhasil membuat audio dan timeline.json!")

if __name__ == "__main__":
    asyncio.run(build_voiceover())
