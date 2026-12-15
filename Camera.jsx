
import { useRef, useState, useEffect } from "react";
import {
  PoseLandmarker,
  FilesetResolver,
  DrawingUtils,
} from "@mediapipe/tasks-vision";

// Calculate knee angle
function calculateAngle(a, b, c, width, height) {
  const radians =
    Math.atan2(
      (c.y - b.y) * height,
      (c.x - b.x) * width
    ) -
    Math.atan2(
      (a.y - b.y) * height,
      (a.x - b.x) * width
    );

  let angle = Math.abs(radians * 180 / Math.PI);

  if (angle > 180) angle = 360 - angle;

  return angle;
}

function Camera({ onRep }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const animationRef = useRef(null);
  const streamRef = useRef(null);

  const stageRef = useRef("waiting");
  const lastRepTimeRef = useRef(0);
  const activeRef = useRef(false);
  const generationRef = useRef(0);

  const [status, setStatus] = useState("Camera not started");
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("Waiting");
  const [kneeAngle, setKneeAngle] = useState(null);

  const cleanup = () => {
    activeRef.current = false;
    generationRef.current += 1;

    cancelAnimationFrame(animationRef.current);

    streamRef.current?.getTracks().forEach(
      (track) => track.stop()
    );

    streamRef.current = null;

    landmarkerRef.current?.close();
    landmarkerRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    const canvas = canvasRef.current;

    if (canvas) {
      canvas.getContext("2d").clearRect(
        0, 0, canvas.width, canvas.height
      );
    }
  };

  useEffect(() => {
    return () => cleanup();
  }, []);

  const startCamera = async () => {
    if (activeRef.current) return;

    activeRef.current = true;
    const generation = ++generationRef.current;

    try {
      setLoading(true);
      setStatus("Loading MediaPipe...");

      stageRef.current = "waiting";
      lastRepTimeRef.current = 0;

      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );

      const landmarker =
        await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "/models/pose_landmarker_lite.task",
          },
          runningMode: "VIDEO",
          numPoses: 1,
        });

      if (generation !== generationRef.current) {
        landmarker.close();
        return;
      }

      landmarkerRef.current = landmarker;

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false,
        });

      if (generation !== generationRef.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }

      streamRef.current = stream;

      const video = videoRef.current;
      video.srcObject = stream;

      await video.play();

      if (generation !== generationRef.current) return;

      const canvas = canvasRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      setRunning(true);
      setLoading(false);
      setStatus("Camera active");

      const ctx = canvas.getContext("2d");
      const drawingUtils = new DrawingUtils(ctx);

      let lastVideoTime = -1;

      const detect = () => {
        if (
          !activeRef.current ||
          !videoRef.current ||
          !landmarkerRef.current
        ) return;

        try {
          if (
            video.readyState >= 2 &&
            video.currentTime !== lastVideoTime
          ) {
            lastVideoTime = video.currentTime;

            const results =
              landmarkerRef.current.detectForVideo(
                video,
                performance.now()
              );

            ctx.clearRect(
              0, 0, canvas.width, canvas.height
            );

            if (results.landmarks.length > 0) {
              const landmarks = results.landmarks[0];

              // Draw skeleton
              drawingUtils.drawConnectors(
                landmarks,
                PoseLandmarker.POSE_CONNECTIONS,
                {
                  color: "#1B9AAA",
                  lineWidth: 4
                }
              );

              drawingUtils.drawLandmarks(landmarks, {
                color: "#FF6A3D",
                lineWidth: 2,
                radius: 4,
              });

              // Left leg landmarks
              const hip = landmarks[23];
              const knee = landmarks[25];
              const ankle = landmarks[27];

              const visible = [hip, knee, ankle].every(
                point =>
                  point.visibility > 0.6 &&
                  point.x >= 0 && point.x <= 1 &&
                  point.y >= 0 && point.y <= 1
              );

              if (visible) {
                const angle = calculateAngle(
                  hip,
                  knee,
                  ankle,
                  canvas.width,
                  canvas.height
                );

                setKneeAngle(Math.round(angle));
                setStatus("Tracking movement");

                // Establish standing position first
                if (
                  angle > 155 &&
                  stageRef.current === "waiting"
                ) {
                  stageRef.current = "up";
                  setStage("Standing");
                }

                // Detect squat position
                if (
                  angle < 115 &&
                  stageRef.current === "up"
                ) {
                  stageRef.current = "down";
                  setStage("Squatting");
                }

                // Detect completed repetition
                if (
                  angle > 155 &&
                  stageRef.current === "down"
                ) {
                  stageRef.current = "up";
                  setStage("Standing");

                  if (
                    performance.now() -
                    lastRepTimeRef.current > 700
                  ) {
                    lastRepTimeRef.current =
                      performance.now();

                    onRep?.();

                    console.log("Squat completed!");
                  }
                }
              } else {
                setStatus("Make your full leg visible");
                setKneeAngle(null);
                stageRef.current = "waiting";
                setStage("Waiting");
              }
            } else {
              setStatus("No person detected");
              setKneeAngle(null);
              stageRef.current = "waiting";
              setStage("Waiting");
            }
          }

          animationRef.current =
            requestAnimationFrame(detect);

        } catch (error) {
          cleanup();
          setRunning(false);
          setStatus("Error: " + error.message);
        }
      };

      detect();

    } catch (error) {
      if (generation !== generationRef.current) return;

      console.error(error);
      cleanup();
      setLoading(false);
      setRunning(false);
      setStatus("Error: " + error.message);
    }
  };

  const stopCamera = () => {
    cleanup();

    stageRef.current = "waiting";

    setRunning(false);
    setLoading(false);
    setStage("Waiting");
    setKneeAngle(null);
    setStatus("Camera stopped");
  };

  return (
    <div style={{
      maxWidth: "700px",
      margin: "25px auto"
    }}>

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

      <div style={{
        background: "#0B2545",
        color: "white",
        padding: "20px",
        borderRadius: "12px",
        marginTop: "20px",
        textAlign: "center"
      }}>

        <p>LIVE MOVEMENT ANALYSIS</p>

        <h1 style={{ color: "#6FD3E0" }}>
          {kneeAngle === null ? "--" : `${kneeAngle}°`}
        </h1>

        <p>Knee angle</p>

        <h3>
          Movement: {stage}
        </h3>

        <p>{status}</p>

      </div>

      {!running ? (
        <button
          onClick={startCamera}
          disabled={loading}
        >
          {loading ? "Loading..." : "Start Camera"}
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
