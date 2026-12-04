const sdk = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21";
const poseModel = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

export function frameObservation(landmarks, aspect) {
  const [nose, left, right] = [landmarks?.[0], landmarks?.[11], landmarks?.[12]];
  if (![nose,left,right].every(point => point && point.visibility >= 0.6)) return null;
  const span = Math.abs(left.x - right.x) * aspect;
  if (span < 0.08) return null;
  const center = (left.x + right.x + nose.x) / 3;
  return { centered: center >= 0.3 && center <= 0.7,
    level: Math.abs(left.y - right.y) / span <= 0.18 };
}

export function summarizeFrames(frames) {
  const usable = frames.filter(Boolean);
  const percent = count => Math.round(100 * count / frames.length);
  if (!frames.length) return null;
  const result = { count:usable.length, visible:percent(usable.length) };
  if (usable.length < 5) return result;
  for (const property of ["centered","level"]) {
    result[property] = Math.round(100 * usable.filter(frame => frame[property]).length / usable.length);
  }
  return result;
}

async function loadDetector() {
  const {FilesetResolver,PoseLandmarker} = await import(sdk + "/vision_bundle.mjs");
  const assets = await FilesetResolver.forVisionTasks(sdk + "/wasm");
  return PoseLandmarker.createFromOptions(assets,{
    baseOptions:{modelAssetPath:poseModel,delegate:"CPU"},runningMode:"VIDEO",numPoses:1,
  });
}

export async function observeCamera(video, onFrame, onFailure, signal, {
  open = constraints => navigator.mediaDevices.getUserMedia(constraints),
  load = loadDetector,
  onPreview = () => {},
} = {}) {
  const stream = await open({video:{width:{ideal:640},height:{ideal:480}},audio:false});
  let detector, timer, lastTime = -1;
  const closeModel = () => {
    clearInterval(timer);
    detector?.close();
    detector = undefined;
  };
  const close = () => {
    closeModel();
    stream.getTracks().forEach(track => track.stop());
    if (video.srcObject === stream) video.srcObject = null;
  };
  signal.addEventListener("abort", close, {once:true});
  stream.getVideoTracks?.().forEach(track => track.addEventListener("ended", () => {
    if (signal.aborted) return;
    close();
    onFailure({deviceEnded:true});
  }, {once:true}));
  try {
    if (signal.aborted) { close(); return; }
    video.srcObject = stream;
    await video.play();
    if (signal.aborted) { close(); return; }
    onPreview();
    try {
      detector = await load();
    } catch {
      if (!signal.aborted) onFailure({previewAvailable:true});
      return;
    }
    if (signal.aborted) { close(); return; }
    timer = setInterval(() => {
      if (video.readyState < 2 || video.currentTime === lastTime) return;
      lastTime = video.currentTime;
      try {
        const result = detector.detectForVideo(video,performance.now());
        onFrame(frameObservation(result.landmarks[0],video.videoWidth / video.videoHeight));
      } catch {
        closeModel();
        if (!signal.aborted) onFailure({previewAvailable:true});
      }
    },350);
    return true;
  } catch (error) {
    close();
    if (!signal.aborted) throw error;
  }
}
