import asyncio
import wave
import subprocess
from google import genai
from google.genai import types

# API Configuration
API_KEY = 'AIzaSyBfC4VXcvJKuFyBo1Gh7-T78CSL-HkTN9Y'
client = genai.Client(api_key=API_KEY)
model = "gemini-live-2.5-flash-preview"

def play_audio_wav(data, sample_rate=24000):
    """Save and play audio data using wave and aplay (Linux)"""
    with wave.open("temp_response.wav", "wb") as wf:
        wf.setnchannels(1)  # Mono
        wf.setsampwidth(2)  # 16-bit
        wf.setframerate(sample_rate)
        wf.writeframes(data)

    # Play using aplay (part of alsa-utils on Linux)
    subprocess.run(["aplay", "temp_response.wav"], capture_output=True)

async def main():
    print("Gemini Conversational AI with Audio Voice is starting...")

    # Configuration for audio modality
    config = {
        "response_modalities": ["AUDIO"],
        "speech_config": {
            "voice_config": {
                "prebuilt_voice_config": {
                    "voice_name": "Aoede"  # High-quality Google voice
                }
            }
        },
    }

    async with client.aio.live.connect(model=model, config=config) as session:
        print("Connected to Gemini Live API")

        while True:
            user_input = input("You: ")
            if user_input.lower() in ['quit', 'exit']:
                break

            # Send text message
            await session.send_client_content(
                turns={"role": "user", "parts": [{"text": user_input}]},
                turn_complete=True
            )

            print("Gemini audio response: ", end="", flush=True)

            # Receive and handle responses
            async for response in session.receive():
                if response.audio_data is not None and response.audio_data.data:
                    # Play the received audio data
                    print(f"[Playing {len(response.audio_data.data)} bytes of audio]")
                    play_audio_wav(response.audio_data.data)
                    break  # Exit after first audio chunk for simplicity
                if response.text is not None:
                    print(response.text, end="", flush=True)

            print()  # New line

    print("Conversation ended")

if __name__ == "__main__":
    asyncio.run(main())
