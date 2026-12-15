
import { useRef, useState } from "react";
import {
  PoseLandmarker,
  FilesetResolver,
  DrawingUtils,
} from "@mediapipe/tasks-vision";

function Camera() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const animationRef = useRef(null);

  const [status, setStatus] = useState("Camera not started");
  const [running, setRunning] = useState(false);

  const startCamera = async () => {
    try {
      setStatus("Loading MediaPipe...");

      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );

      const landmarker = await PoseLandmarker.createFromOptions(
        vision,
        {
          baseOptions: {
            modelAssetPath: "/models/pose_landmarker_lite.task",
          },
          runningMode: "VIDEO",
          numPoses: 1,
        }
      );

      landmarkerRef.current = landmarker;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });

      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();

      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      setRunning(true);
      setStatus("Camera active — detecting pose!");

      const drawingUtils = new DrawingUtils(
        canvas.getContext("2d")
      );

      const detect = () => {
        if (!videoRef.current || !landmarkerRef.current) return;

        const results = landmarkerRef.current.detectForVideo(
          videoRef.current,
          performance.now()
        );

        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (results.landmarks.length > 0) {
          for (const landmarks of results.landmarks) {
            drawingUtils.drawConnectors(
              landmarks,
              PoseLandmarker.POSE_CONNECTIONS,
              { color: "#1B9AAA", lineWidth: 4 }
            );

            drawingUtils.drawLandmarks(landmarks, {
              color: "#FF6A3D",
              radius: 4,
            });
          }
        }

        animationRef.current = requestAnimationFrame(detect);
      };

      detect();

    } catch (error) {
      console.error(error);
      setStatus("Error: " + error.message);
    }
  };

  const stopCamera = () => {
    cancelAnimationFrame(animationRef.current);

    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject
        .getTracks()
        .forEach((track) => track.stop());

      videoRef.current.srcObject = null;
    }

    landmarkerRef.current?.close();
    landmarkerRef.current = null;

    const ctx = canvasRef.current?.getContext("2d");

    if (ctx) {
      ctx.clearRect(
        0, 0,
        canvasRef.current.width,
        canvasRef.current.height
      );
    }

    setRunning(false);
    setStatus("Camera stopped");
  };

  return (
    <div style={{ maxWidth: "700px", margin: "25px auto" }}>
      <div style={{
        position: "relative",
        background: "#0B2545",
        borderRadius: "16px",
        overflow: "hidden"
      }}>
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            width: "100%",
            display: "block",
            transform: "scaleX(-1)"
          }}
        />

        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            transform: "scaleX(-1)"
          }}
        />
      </div>

      <p>{status}</p>

      {!running ? (
        <button onClick={startCamera}>
          Start Camera
        </button>
      ) : (
        <button
          onClick={stopCamera}
          style={{ background: "#FF6A3D" }}
        >
          Stop Camera
        </button>
      )}
    </div>
  );
}

export default Camera;
