
let currentAudio = null;

export function playVoice(event, language = "English") {
  const prefix = language === "Tamil" ? "ta" : "en";

  const audioPath =
    `${import.meta.env.BASE_URL}audio/${prefix}_${event}.mp3`;

  // Prevent overlapping voice messages
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }

  currentAudio = new Audio(audioPath);

  currentAudio.play().catch((error) => {
    console.error("Voice playback error:", error);
  });
}

export function stopVoice() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
}
