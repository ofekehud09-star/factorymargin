// Hebrew phonemization follows the CC BY 4.0 ReNikud decoding method.
// Voice weights: thewh1teagle/piper-he-noa (CC BY 4.0).
import {durationOutput,exposeDurations,phonemeFrames} from "./piper-timing.mjs";
const runtimeUrl = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/";
const renikudUrl = "https://huggingface.co/thewh1teagle/renikud/resolve/main/model.onnx";
const piperUrl = "https://huggingface.co/thewh1teagle/piper-he-noa/resolve/23f8e06909e9a1e562a50f99df63e3785451379a/he_IL-noa-medium.onnx";
let engine;

async function fetchFile(url, kind) {
  const response = await fetch(url,{cache:"force-cache"});
  if (!response.ok) throw new Error("Voice asset could not be loaded.");
  return response[kind]();
}

function getEngine() {
  if (!engine) {
    engine = (async () => {
      const [ort,metadata,config,g2pFile,voiceFile] = await Promise.all([
        import(runtimeUrl + "ort.min.mjs"),
        fetchFile(new URL("./hebrew-phonemes.json",import.meta.url),"json"),
        fetchFile(new URL("./hebrew-voice.json",import.meta.url),"json"),
        fetchFile(renikudUrl,"arrayBuffer"),
        fetchFile(piperUrl,"arrayBuffer"),
      ]);
      ort.env.wasm.wasmPaths = runtimeUrl;
      ort.env.wasm.numThreads = 1;
      const open = file => ort.InferenceSession.create(file,{executionProviders:["wasm"]});
      const openVoice = () => Promise.resolve().then(() => open(exposeDurations(voiceFile)))
        .catch(() => open(new Uint8Array(voiceFile)));
      const [g2p,piper] = await Promise.all([open(new Uint8Array(g2pFile)),openVoice()]);
      return {ort,metadata,config,g2p,piper};
    })().catch(error => { engine = undefined; throw error; });
  }
  return engine;
}

export async function prepareHebrewVoice() {
  await getEngine();
}

function topIndex(tensor, row, allowed) {
  const width = tensor.dims.at(-1);
  const offset = row * width;
  let best = allowed?.[0] ?? 0;
  if (allowed?.length) {
    for (const index of allowed) if (tensor.data[offset + index] > tensor.data[offset + best]) best = index;
  } else {
    for (let index = 1; index < width; index++) if (tensor.data[offset + index] > tensor.data[offset + best]) best = index;
  }
  return best;
}

function int64(ort, values, dimensions) {
  return new ort.Tensor("int64",BigInt64Array.from(values,value => BigInt(value)),dimensions);
}

export function piperIds(ipa, map) {
  const values = [...map["^"],...map["_"]];
  for (const symbol of ipa) {
    if (map[symbol]) values.push(...map[symbol],...map["_"]);
  }
  return [...values,...map["$"]];
}

const digits = ["אפס","אחת","שתיים","שלוש","ארבע","חמש","שש","שבע","שמונה","תשע","עשר"];
const tens = ["","","עשרים","שלושים","ארבעים","חמישים","שישים","שבעים","שמונים","תשעים"];
const hundreds = ["","מאה","מאתיים","שלוש מאות","ארבע מאות","חמש מאות","שש מאות","שבע מאות","שמונה מאות","תשע מאות"];
const latinNames = ["איי","בי","סי","די","אי","אף","ג׳י","אייץ׳","איי","ג׳יי","קיי","אל","אם","אן","או","פי","קיו","אר","אס","טי","יו","וי","דאבליו","אקס","וואי","זד"];

function spokenNumber(token) {
  const [whole,decimal] = token.split(".");
  const value = Number(whole);
  const perDigit = digitsText => Array.from(digitsText,digit => digits[Number(digit)]).join(" ");
  let result;
  if (value > 999 || (whole.length > 1 && whole.startsWith("0"))) result = perDigit(whole);
  else if (value <= 10) result = digits[value];
  else if (value < 20) result = digits[value - 10] + " עשרה";
  else if (value < 100) result = tens[Math.floor(value / 10)] + (value % 10 ? " ו" + digits[value % 10] : "");
  else result = hundreds[Math.floor(value / 100)] + (value % 100 ? " ו" + spokenNumber(String(value % 100)) : "");
  return result + (decimal ? " נקודה " + perDigit(decimal) : "");
}

export function normalizeHebrewSpeech(text) {
  return text.slice(0,300).replace(/\d+(?:\.\d+)?/g,spokenNumber)
    .replace(/%/g," אחוז")
    .replace(/[A-Za-z]+/g,word => Array.from(word.toUpperCase(),letter => latinNames[letter.charCodeAt(0) - 65]).join(" "))
    .replace(/[׳’]/g,"'").replace(/״/g,'"').normalize("NFD");
}

export function wavAudio(pcm,sampleRate) {
  const bytes = new ArrayBuffer(44 + pcm.length * 2);
  const view = new DataView(bytes);
  function tag(offset,value) {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i,value.charCodeAt(i));
  }
  tag(0,"RIFF");
  view.setUint32(4,bytes.byteLength - 8,true);
  tag(8,"WAVEfmt ");
  view.setUint32(16,16,true);
  view.setUint16(20,1,true);
  view.setUint16(22,1,true);
  view.setUint32(24,sampleRate,true);
  view.setUint32(28,sampleRate * 2,true);
  view.setUint16(32,2,true);
  view.setUint16(34,16,true);
  tag(36,"data");
  view.setUint32(40,pcm.length * 2,true);
  pcm.forEach((sample,index) => view.setInt16(44 + index * 2,
    Math.round(Math.max(-1,Math.min(1,sample)) * 32767),true));
  return new Blob([bytes],{type:"audio/wav"});
}

export async function synthesizeHebrew(text, rate = 1) {
  const {ort,metadata,config,g2p,piper} = await getEngine();
  const normalized = normalizeHebrewSpeech(text);
  const characters = Array.from(normalized);
  const tokens = [metadata.cls_token_id,...characters.map(char => metadata.vocab[char] ?? metadata.vocab["[UNK]"] ?? 0),metadata.sep_token_id];
  const outputs = await g2p.run({
    input_ids:int64(ort,tokens,[1,tokens.length]),
    attention_mask:int64(ort,tokens.map(() => 1),[1,tokens.length]),
  });
  const {consonant_logits:consonants,vowel_logits:vowels,stress_logits:stress} = outputs;
  const stressed = new Set();
  for (let start = 0; start < characters.length;) {
    if (/\s/u.test(characters[start])) { start++; continue; }
    let end = start + 1, strongest = start + 1;
    while (end < characters.length && !/\s/u.test(characters[end])) {
      if (stress.data[(end + 1) * 2 + 1] > stress.data[strongest * 2 + 1]) strongest = end + 1;
      end++;
    }
    stressed.add(strongest);
    start = end;
  }
  let ipa = "";
  characters.forEach((character,index) => {
    if (!/[א-ת]/u.test(character)) {
      if (/[\s,.!?;:-]/u.test(character)) ipa += character;
      return;
    }
    const row = index + 1;
    const next = characters[index + 1] || "";
    let consonant = metadata.consonant_vocab[topIndex(consonants,row,metadata.letter_consonant_constraints[character])];
    if (next === "'" && metadata.geresh_map[character]) consonant = metadata.geresh_map[character];
    const vowel = metadata.vowel_vocab[topIndex(vowels,row)];
    const accent = stressed.has(row) ? "ˈ" : "";
    if (character === "ח" && !/[א-ת]/u.test(next) && vowel === "a") ipa += accent + "aχ";
    else ipa += (consonant === "∅" ? "" : consonant || "") + accent + (vowel === "∅" ? "" : vowel || "");
  });
  const ids = piperIds(ipa,config.phoneme_id_map);
  if (ids.length < 5) throw new Error("No supported phonemes.");
  const synthesis = await piper.run({
    input:int64(ort,ids,[1,ids.length]),
    input_lengths:int64(ort,[ids.length],[1]),
    scales:new ort.Tensor("float32",Float32Array.from([0.55,1 / rate,0.62]),[3]),
    sid:int64(ort,[config.speaker_id_map.noa],[1]),
  });
  const pcm = synthesis.output.data;
  const timing = phonemeFrames(ipa,config.phoneme_id_map,synthesis[durationOutput]?.data);
  return {pcm:Float32Array.from(pcm),sampleRate:config.audio.sample_rate,ipa,timing};
}

function poseFor(phone) {
  if (!/[\p{L}]/u.test(phone) || /[pmb]/u.test(phone)) return "closed";
  if (/[uow]/u.test(phone)) return "round";
  if (/[fv]/u.test(phone)) return "teeth";
  return "open";
}

export function mouthTrack(pcm,sampleRate,ipa,timing = []) {
  const step = 0.035;
  const samples = Math.round(sampleRate * step);
  const levels = [];
  for (let start = 0; start < pcm.length; start += samples) {
    let squares = 0;
    for (let i = start; i < Math.min(pcm.length,start + samples); i++) squares += pcm[i] ** 2;
    levels.push(Math.sqrt(squares / samples));
  }
  const gate = Math.max(0.008,Math.max(...levels) * 0.09);
  const peak = Math.max(gate * 3,levels.slice().sort((left,right) => left - right)[Math.floor(levels.length * 0.86)] || 0);
  const phones = Array.from(ipa).filter(char => /[\p{L}]/u.test(char)).map(char => [
    poseFor(char), /[uowaei]/u.test(char) ? 1.45 : /[pmb]/u.test(char) ? 0.65 : 0.85,
  ]);
  const duration = pcm.length / sampleRate;
  const totalFrames = timing.reduce((sum,[,frames]) => sum + frames,0);
  let end = 0;
  const cues = timing.map(([phone,frames],i) => {
    end += frames;
    return [phone ? poseFor(phone) : poseFor(timing[i - 1]?.[0] || ""),end / totalFrames * duration];
  });
  const audible = levels.map((level,i) => level > gate ||
    (levels[i - 1] > gate && levels[i + 1] > gate));
  const active = audible.filter(Boolean).length;
  const weight = phones.reduce((sum,phone) => sum + phone[1],0);
  let elapsed = 0, pointer = 0, boundary = phones[0]?.[1] || 0;
  const frames = audible.map(voiced => {
    if (!voiced) return "closed";
    elapsed++;
    const target = elapsed / Math.max(1,active) * weight;
    while (boundary < target && pointer + 1 < phones.length) boundary += phones[++pointer][1];
    return phones[pointer]?.[0] || "open";
  });
  const shapeAt = time => (cues.length ? cues.find(([,finish]) => time + 0.018 < finish)?.[0]
    : frames[Math.floor(time / step)]) || "closed";
  shapeAt.strengthAt = time => {
    const index = Math.floor(time / step);
    const level = levels[index] || 0;
    return Math.min(1,0.38 + 0.62 * Math.sqrt(level / peak));
  };
  return shapeAt;
}
