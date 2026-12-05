const workers = new Map();

export function speechTask(channel,action,payload = {}, transfer = []) {
  if (!workers.has(channel)) {
    const worker = new Worker(new URL("./speech-worker.mjs",import.meta.url),{type:"module"});
    const pending = new Map();
    const state = {worker,pending,id:0};
    worker.onmessage = ({data}) => {
      const task = pending.get(data.id);
      if (!task) return;
      pending.delete(data.id);
      if (data.error) task.reject(new Error(data.error));
      else task.resolve(data.result);
    };
    worker.onerror = event => {
      for (const task of pending.values()) task.reject(new Error(event.message || "Speech worker failed"));
      pending.clear();
      worker.terminate();
      workers.delete(channel);
    };
    workers.set(channel,state);
  }
  const {worker,pending,id} = workers.get(channel);
  workers.get(channel).id++;
  return new Promise((resolve,reject) => {
    pending.set(id,{resolve,reject});
    try { worker.postMessage({id,action,payload},transfer); }
    catch (error) { pending.delete(id); reject(error); }
  });
}
