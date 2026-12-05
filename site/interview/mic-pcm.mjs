class InterviewInput extends AudioWorkletProcessor {
  buffer = new Float32Array(Math.round(sampleRate / 10));
  offset = 0;

  process(inputs) {
    const samples = inputs[0]?.[0];
    if (!samples) return true;
    for (const sample of samples) {
      this.buffer[this.offset++] = sample;
      if (this.offset === this.buffer.length) {
        this.port.postMessage(this.buffer,[this.buffer.buffer]);
        this.buffer = new Float32Array(Math.round(sampleRate / 10));
        this.offset = 0;
      }
    }
    return true;
  }
}

registerProcessor("interview-input",InterviewInput);
