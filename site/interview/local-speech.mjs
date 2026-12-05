let loading;
const sampleRate = 16000;

export async function getTranscriber() {
  if (!loading) {
    loading = (async () => {
      const {pipeline,env} = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2");
      env.allowLocalModels = false;
      // Load the WASM factory from its pinned CDN URL instead of importing a Blob script.
      env.useWasmCache = false;
      env.backends.onnx.wasm.numThreads = 1;
      env.backends.onnx.wasm.proxy = false;
      return pipeline("automatic-speech-recognition","Xenova/whisper-tiny",{device:"wasm",dtype:"q8"});
    })().catch(error => { loading = undefined; throw error; });
  }
  return loading;
}

export function resampleVoice(chunks,sourceRate, targetRate = 16000) {
  const ratio = sourceRate / targetRate;
  const frameCount = chunks.reduce((count,chunk) => count + chunk.length,0);
  const samples = new Float32Array(frameCount);
  let offset = 0;
  for (const chunk of chunks) {
    samples.set(chunk,offset);
    offset += chunk.length;
  }
  if (ratio === 1) return samples;
  const output = new Float32Array(Math.floor(frameCount / ratio));
  for (let i = 0; i < output.length; i++) {
    const start = i * ratio;
    const end = (i + 1) * ratio;
    let sum = 0;
    for (let j = Math.floor(start); j < end && j < samples.length; j++) {
      sum += samples[j] * (Math.min(end,j + 1) - Math.max(start,j));
    }
    output[i] = sum / ratio;
  }
  return output;
}

export async function recognizeSamples(samples,language) {
  const transcribe = await getTranscriber();
  return transcribe(samples,{
    language:language === "he" ? "hebrew" : "english",task:"transcribe",chunk_length_s:20,stride_length_s:3,
  });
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
    const result = await (task || recognizeSamples)(samples,language);
    return result.text.trim();
  } finally {
    await context.close();
  }
}
