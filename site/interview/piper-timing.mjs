// ONNX ModelProto.graph is field 7. GraphProto.output is field 12.
export const durationOutput = "/Ceil_output_0";
const valueInfo = Uint8Array.from([
  10,14,47,67,101,105,108,95,111,117,116,112,117,116,95,48,
  18,36,10,34,8,1,18,30,10,12,18,10,98,97,116,99,104,95,115,105,122,101,
  10,2,8,1,10,10,18,8,112,104,111,110,101,109,101,115,
]);

function readVarint(bytes,offset) {
  let value = 0;
  let factor = 1;
  while (offset < bytes.length && factor <= 2 ** 49) {
    const next = bytes[offset++];
    value += (next & 127) * factor;
    if (next < 128) return [value,offset];
    factor *= 128;
  }
  throw new Error("Invalid ONNX field");
}

function varint(value) {
  const bytes = [];
  while (value >= 128) {
    bytes.push((value % 128) + 128);
    value = Math.floor(value / 128);
  }
  return Uint8Array.from([...bytes,value]);
}

export function exposeDurations(buffer) {
  const input = new Uint8Array(buffer);
  const extension = Uint8Array.from([98,valueInfo.length,...valueInfo]);
  for (let offset = 0; offset < input.length;) {
    const [tag,start] = readVarint(input,offset);
    const wire = tag % 8;
    if (wire === 0) { [,offset] = readVarint(input,start); continue; }
    if (wire === 1 || wire === 5) { offset = start + (wire === 1 ? 8 : 4); continue; }
    if (wire !== 2) throw new Error("Unsupported ONNX field");
    const [length,block] = readVarint(input,start);
    const end = block + length;
    if (end > input.length) throw new Error("Truncated ONNX model");
    if (tag === 58) {
      const nextLength = varint(length + extension.length);
      const output = new Uint8Array(input.length + nextLength.length - (block - start) + extension.length);
      output.set(input.subarray(0,start));
      output.set(nextLength,start);
      const graph = start + nextLength.length;
      output.set(input.subarray(block,end),graph);
      output.set(extension,graph + length);
      output.set(input.subarray(end),graph + length + extension.length);
      return output;
    }
    offset = end;
  }
  throw new Error("ONNX voice graph is missing");
}

export function phonemeFrames(ipa,map,durations) {
  if (!durations) return [];
  let offset = 0;
  const entries = [];
  const push = (token,phone) => {
    const count = map[token].length;
    let duration = 0;
    for (let i = 0; i < count; i++) duration += durations[offset++] || 0;
    entries.push([phone,duration]);
  };
  push("^","");
  push("_","");
  for (const phone of ipa) {
    if (!map[phone]) continue;
    push(phone,phone);
    push("_","");
  }
  push("$","");
  return offset === durations.length ? entries.filter(([,duration]) => duration > 0) : [];
}
