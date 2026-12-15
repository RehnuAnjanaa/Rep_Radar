import { playVoice } from "./VoiceCoach";

import { useRef, useState, useEffect } from "react";
import {
  PoseLandmarker,
  FilesetResolver,
  DrawingUtils,
} from "@mediapipe/tasks-vision";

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

function getLeg(landmarks, indices, width, height) {
  const [hip, knee, ankle] = indices.map(
    index => landmarks[index]
  );

  const points = [hip, knee, ankle];

  const visibility = Math.min(
    ...points.map(point => point.visibility ?? 0)
  );

  const visible = points.every(point =>
    point.visibility > 0.5 &&
    point.x >= 0 && point.x <= 1 &&
    point.y >= 0 && point.y <= 1
  );

  return {
    visible,
    visibility,
    angle: calculateAngle(
      hip, knee, ankle, width, height
    )
  };
}

function Camera({ onRep, exercise = "Squat", language = "English" }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const landmarkerRef = useRef(null);
  const animationRef = useRef(null);
  const streamRef = useRef(null);

  const stageRef = useRef("waiting");
  const measurementRef = useRef(null);
  const uprightRef = useRef(null);
  const lostSinceRef = useRef(null);
  const warnedRef = useRef(false);
  const lastRepTimeRef = useRef(0);
  const activeRef = useRef(false);
  const generationRef = useRef(0);
  const lastSeenRef = useRef(0);
  const smoothAngleRef = useRef(null);
  const selectedLegRef = useRef(null);

  const [status, setStatus] = useState(
    "Camera not started"
  );

  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("Waiting");
  const [kneeAngle, setKneeAngle] = useState(null);
  const [leftAngle, setLeftAngle] = useState(null);
  const [rightAngle, setRightAngle] = useState(null);
  const [trackedLeg, setTrackedLeg] = useState("--");
  const [detectedReps, setDetectedReps] = useState(0);

  const cleanup = () => {
    activeRef.current = false;
    generationRef.current += 1;

    cancelAnimationFrame(animationRef.current);

    streamRef.current?.getTracks().forEach(
      track => track.stop()
    );

    streamRef.current = null;

    landmarkerRef.current?.close();
    landmarkerRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    const canvas = canvasRef.current;

    if (canvas) {
      canvas.getContext("2d")?.clearRect(
        0, 0, canvas.width, canvas.height
      );
    }
  };

  useEffect(() => {
    return () => cleanup();
  }, []);

  const resetMovement = () => {
    stageRef.current = "waiting";
    measurementRef.current = null;
    uprightRef.current = null;
    smoothAngleRef.current = null;
    selectedLegRef.current = null;

    setStage("Waiting");
    setKneeAngle(null);
    setTrackedLeg("--");
  };

  const startCamera = async () => {
    if (activeRef.current) return;

    activeRef.current = true;
    lostSinceRef.current = null;
    warnedRef.current = false;
    playVoice("start", language);
    const generation = ++generationRef.current;

    try {
      setLoading(true);
      setStatus("Loading MediaPipe...");

      resetMovement();

      lastRepTimeRef.current = 0;
      lastSeenRef.current = 0;

      const vision =
        await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

      const landmarker =
        await PoseLandmarker.createFromOptions(
          vision,
          {
            baseOptions: {
              modelAssetPath:
                "/models/pose_landmarker_lite.task",
            },
            runningMode: "VIDEO",
            numPoses: 1,
          }
        );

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
        stream.getTracks().forEach(
          track => track.stop()
        );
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

            const now = performance.now();

            const results =
              landmarkerRef.current.detectForVideo(
                video,
                now
              );

            ctx.clearRect(
              0, 0, canvas.width, canvas.height
            );

            let validTracking = false;

            if (results.landmarks.length > 0) {
              const landmarks = results.landmarks[0];

              // Draw skeleton
              drawingUtils.drawConnectors(
                landmarks,
                PoseLandmarker.POSE_CONNECTIONS,
                {
                  color: "#42E8D1",
                  lineWidth: 4
                }
              );

              drawingUtils.drawLandmarks(
                landmarks,
                {
                  color: "#FF6A3D",
                  radius: 4
                }
              );

              // Measure both legs
              const left = getLeg(
                landmarks,
                [23, 25, 27],
                canvas.width,
                canvas.height
              );

              const right = getLeg(
                landmarks,
                [24, 26, 28],
                canvas.width,
                canvas.height
              );

              setLeftAngle(
                left.visible
                  ? Math.round(left.angle)
                  : null
              );

              setRightAngle(
                right.visible
                  ? Math.round(right.angle)
                  : null
              );

              // Choose a visible leg and keep tracking it
              if (!selectedLegRef.current || stageRef.current === "waiting") {
                const previousLeg = selectedLegRef.current;
                if (left.visible && right.visible) {
                  selectedLegRef.current =
                    left.visibility >= right.visibility
                      ? "Left"
                      : "Right";
                } else if (left.visible) {
                  selectedLegRef.current = "Left";
                } else if (right.visible) {
                  selectedLegRef.current = "Right";
                }
                if (previousLeg !== selectedLegRef.current) smoothAngleRef.current = null;
              }

              const selectedLeg =
                selectedLegRef.current === "Left"
                  ? left
                  : right;

              if (
                selectedLegRef.current &&
                selectedLeg.visible
              ) {
                validTracking = true;
                lostSinceRef.current = null;
                warnedRef.current = false;
                lastSeenRef.current = now;

                setTrackedLeg(selectedLegRef.current);

                // Smooth angle readings
                const rawAngle = selectedLeg.angle;

                smoothAngleRef.current =
                  smoothAngleRef.current === null
                    ? rawAngle
                    : smoothAngleRef.current * 0.4 +
                      rawAngle * 0.6;

                const angle = smoothAngleRef.current;

                setKneeAngle(Math.round(angle));

                // Separate exercise thresholds
                const isLunge = exercise === "Lunges";

                const downThreshold =
                  isLunge ? 125 : 140;

                const upThreshold =
                  isLunge ? 145 : 155;

                setStatus(stageRef.current === "down" ? `Rise to ${upThreshold}° to complete rep` : stageRef.current === "up" ? `Lower to ${downThreshold}° to detect bend` : `Start upright at ${upThreshold}° or above`);

                // Record the movement from the upright position.
                if (stageRef.current === "up") {
                  if (angle >= upThreshold && !measurementRef.current) uprightRef.current = angle;
                  if (angle < upThreshold - 5 && !measurementRef.current) {
                    measurementRef.current = { start: now, min: angle, max: uprightRef.current ?? upThreshold };
                  }
                }
                if (measurementRef.current) {
                  measurementRef.current.min = Math.min(measurementRef.current.min, angle);
                  measurementRef.current.max = Math.max(measurementRef.current.max, angle);
                }
                // Establish starting position
                if (
                  angle >= upThreshold &&
                  stageRef.current === "waiting"
                ) {
                  stageRef.current = "up";

                  setStage(
                    isLunge ? "Upright" : "Standing"
                  );
                }

                // Detect downward movement
                if (
                  angle <= downThreshold &&
                  stageRef.current === "up"
                ) {
                  stageRef.current = "down";

                  setStage(
                    isLunge ? "Lowered" : "Squatting"
                  );
                }

                // Detect completed repetition
                if (
                  angle >= upThreshold &&
                  stageRef.current === "down"
                ) {
                  stageRef.current = "up";

                  setStage(
                    isLunge ? "Upright" : "Standing"
                  );

                  if (
                    now - lastRepTimeRef.current > 700
                  ) {
                    lastRepTimeRef.current = now;

                    setDetectedReps(
                      previous => previous + 1
                    );

                    const m = measurementRef.current;
                    onRep?.(m ? { minAngle: m.min, maxAngle: m.max, range: m.max - m.min, duration: (now - m.start) / 1000 } : undefined);

                    console.log(
                      `${exercise}: Rep completed!`
                    );
                  }
                }

                if (stageRef.current === "up" && angle >= upThreshold) { measurementRef.current = null; uprightRef.current = angle; }
                if (stageRef.current === "waiting") {
                  setStatus(
                    `Start upright: ${Math.round(angle)}° / target ${upThreshold}°`
                  );
                }
              }
            } else {
              setLeftAngle(null);
              setRightAngle(null);
            }

            // Allow brief tracking interruptions
            if (!validTracking) {
              if (lostSinceRef.current === null) lostSinceRef.current = now;
              if (!warnedRef.current && now - lostSinceRef.current > 1500) {
                warnedRef.current = true;
                playVoice("tracking_lost", language);
              }
              setStatus(
                "Keep your hip, knee and ankle visible"
              );

              if (now - lastSeenRef.current > 1200) {
                resetMovement();
              }
            }
          }

          animationRef.current =
            requestAnimationFrame(detect);

        } catch (error) {
          cleanup();
          setRunning(false);
          setLoading(false);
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
    playVoice("stop", language);
    cleanup();
    resetMovement();

    setRunning(false);
    setLoading(false);
    setLeftAngle(null);
    setRightAngle(null);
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
        overflow: "hidden",
        border: "1px solid rgba(66,232,209,0.2)"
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

        {running && (
          <div style={{
            position: "absolute",
            top: "12px",
            left: "12px",
            background: "#070F1E",
            color: "#42E8D1",
            padding: "8px 12px",
            borderRadius: "8px",
            fontSize: "11px"
          }}>
            ● CAMERA ACTIVE
          </div>
        )}

      </div>

      <div style={{
        background: "#0B2545",
        color: "white",
        padding: "20px",
        borderRadius: "16px",
        marginTop: "20px",
        textAlign: "center"
      }}>

        <p style={{
          color: "#42E8D1",
          fontSize: "12px",
          letterSpacing: "2px"
        }}>
          LIVE MOVEMENT ANALYSIS
        </p>

        <h1 style={{
          color: "#42E8D1",
          fontSize: "55px",
          margin: "10px"
        }}>
          {kneeAngle === null
            ? "--"
            : `${kneeAngle}°`}
        </h1>

        <p>Tracked knee angle</p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "12px",
          marginTop: "20px"
        }}>

          <div className="dashboard-info">
            <p>LEFT KNEE</p>
            <h2 style={{ color: "#42E8D1" }}>
              {leftAngle === null
                ? "--"
                : `${leftAngle}°`}
            </h2>
          </div>

          <div className="dashboard-info">
            <p>RIGHT KNEE</p>
            <h2 style={{ color: "#42E8D1" }}>
              {rightAngle === null
                ? "--"
                : `${rightAngle}°`}
            </h2>
          </div>

        </div>

        <h3>Movement: {stage}</h3>

        <p>Tracking leg: {trackedLeg}</p>

        <p>Detected reps: {detectedReps}</p>

        <p style={{ color: "#91A6BC" }}>
          {status}
        </p>

      </div>

      {!running ? (
        <button
          onClick={startCamera}
          disabled={loading}
        >
          {loading
            ? "Loading..."
            : "Start Camera"}
        </button>
      ) : (
        <button
          onClick={stopCamera}
          style={{
            background: "#FF6A3D",
            color: "white"
          }}
        >
          Stop Camera
        </button>
      )}

    </div>
  );
}

export default Camera;

