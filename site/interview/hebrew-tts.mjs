// Hebrew phonemization follows the CC BY 4.0 ReNikud decoding method.
// Voice weights: thewh1teagle/piper-he-noa (CC BY 4.0).
const runtimeUrl = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/";
const renikudUrl = "https://huggingface.co/thewh1teagle/renikud/resolve/main/model.onnx";
const piperUrl = "https://huggingface.co/thewh1teagle/piper-he-noa/resolve/main/he_IL-noa-medium.onnx";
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
      const [g2p,piper] = await Promise.all([g2pFile,voiceFile].map(file =>
        ort.InferenceSession.create(new Uint8Array(file),{executionProviders:["wasm"]})));
      return {ort,metadata,config,g2p,piper};
    })().catch(error => { engine = undefined; throw error; });
  }
  return engine;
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

export async function synthesizeHebrew(text, rate = 1) {
  const {ort,metadata,config,g2p,piper} = await getEngine();
  const normalized = text.slice(0,300).replace(/[׳’]/g,"'").replace(/״/g,'"').normalize("NFD");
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
    scales:new ort.Tensor("float32",Float32Array.from([0.55,1 / rate,0.7]),[3]),
    sid:int64(ort,[config.speaker_id_map.noa],[1]),
  });
  const pcm = synthesis.output.data;
  return {pcm:Float32Array.from(pcm),sampleRate:config.audio.sample_rate};
}
