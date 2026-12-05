let loading;
const sampleRate = 16000;

export async function getTranscriber() {
  if (!loading) {
    loading = (async () => {
      const {pipeline,env} = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2");
      env.allowLocalModels = false;
      return pipeline("automatic-speech-recognition","Xenova/whisper-tiny",{device:"wasm",dtype:"q8"});
    })().catch(error => { loading = undefined; throw error; });
  }
  return loading;
}

export async function transcribeLocally(blob, language, progress = () => {}, onDuration = () => {}, task) {
  const context = new AudioContext();
  try {
    progress("Decoding audio");
    const decoded = await context.decodeAudioData(await blob.arrayBuffer());
    onDuration(decoded.duration);
    const frames = Math.max(1,Math.ceil(decoded.duration * sampleRate));
    const offline = new OfflineAudioContext(1,frames,sampleRate);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start();
    const rendered = await offline.startRendering();
    progress("Loading Hebrew-capable transcription model");
    progress("Transcribing");
    const samples = rendered.getChannelData(0);
    const result = task ? await task(samples,language) : await (await getTranscriber())(samples,{
      language:language === "he" ? "hebrew" : "english",task:"transcribe",chunk_length_s:20,stride_length_s:3,
    });
    return result.text.trim();
  } finally {
    await context.close();
  }
}
