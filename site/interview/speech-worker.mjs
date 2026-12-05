import { getTranscriber, recognizeSamples } from "./local-speech.mjs";
import { prepareHebrewVoice, synthesizeHebrew } from "./hebrew-tts.mjs";

self.onmessage = async ({data:{id,action,payload}}) => {
  try {
    let result;
    if (action === "warmTranscript") await getTranscriber();
    if (action === "warmVoice") await prepareHebrewVoice();
    if (action === "voice") result = await synthesizeHebrew(payload.text,payload.rate);
    if (action === "transcribe") result = await recognizeSamples(payload.samples,payload.language);
    self.postMessage({id,result},result?.pcm ? [result.pcm.buffer] : []);
  } catch (error) {
    self.postMessage({id,error:error instanceof Error ? error.message : String(error)});
  }
};
