export async function playSarvamOrBrowserTTS(text, speaker = 'simran_en_customer', ttsFn) {
  try {
    const { audioBase64, mock } = await ttsFn(text, speaker);
    if (audioBase64 && !mock) {
      const audio = new Audio(`data:audio/wav;base64,${audioBase64}`);
      await audio.play();
      return;
    }
  } catch {
    // Fallback cleanly to browser SpeechSynthesis
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-IN';
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  }
}
