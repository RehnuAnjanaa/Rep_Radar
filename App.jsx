
import Camera from "./Camera";
import { useState } from "react";
import "./App.css";

function App() {
  const [screen, setScreen] = useState("home");
  const [exercise, setExercise] = useState("Squat");
  const [language, setLanguage] = useState("English");
  const [reps, setReps] = useState(0);

  const handleRep = () => {
    setReps(previous => previous + 1);
  };

  return (
    <div className="app">

      <nav className="navbar">
        <h1>RepRadar<span>.</span></h1>
        <p>AI MOVEMENT INTELLIGENCE</p>
      </nav>

      {screen === "home" && (
        <main className="hero">

          <div className="hero-text">

            <span className="tag">
              THE FUTURE OF MOVEMENT
            </span>

            <h2>
              Every rep.<br />
              A better you.
            </h2>

            <p>
              Discover the intelligence behind your movement.
              Track repetitions, understand your form and
              build better movement habits with RepRadar.
            </p>

            <button onClick={() => setScreen("exercise")}>
              Launch your session →
            </button>

            <p style={{
              fontSize: "11px",
              letterSpacing: "2px",
              marginTop: "25px"
            }}>
              COMPUTER VISION · POSE TRACKING · MOVEMENT
            </p>

          </div>

          <div className="hero-card">
            <div className="radar"></div>
            <h2>YOUR MOVEMENT.</h2>
            <h2>YOUR PROGRESS.</h2>
            <p>Every movement tells a story.</p>
          </div>

        </main>
      )}

      {screen === "exercise" && (
        <main className="content">

          <span className="tag">01 / SELECT MOVEMENT</span>

          <h2>Choose your challenge.</h2>

          <p>
            Select the exercise you want to analyse.
          </p>

          <div className="exercise-grid">

            <button
              className={
                exercise === "Squat"
                  ? "exercise selected"
                  : "exercise"
              }
              onClick={() => setExercise("Squat")}
            >
              <span>🏋️</span>
              <h3>Squat</h3>
              <p>Track repetitions and knee movement.</p>
            </button>

            <button
              className="exercise"
              disabled
            >
              <span>🧍</span>
              <h3>Single-leg squat</h3>
              <p>Balance and control — coming soon.</p>
            </button>

          </div>

          <button onClick={() => setScreen("setup")}>
            Configure session →
          </button>

        </main>
      )}

      {screen === "setup" && (
        <main className="content">

          <span className="tag">02 / CALIBRATION</span>

          <h2>Prepare your space.</h2>

          <p>
            A clear camera view helps RepRadar
            track your movements.
          </p>

          <div className="setup-card">

            <h3>◉ Camera calibration</h3>

            <p>01 — Position your device securely.</p>
            <p>02 — Keep your entire body visible.</p>
            <p>03 — Use a clear, well-lit space.</p>
            <p>04 — Stand sideways for squat counting.</p>

          </div>

          <h3>Preferred language</h3>

          <div className="language-row">

            {["English", "தமிழ்"].map(lang => (
              <button
                key={lang}
                className={
                  language === lang ? "selected" : ""
                }
                onClick={() => setLanguage(lang)}
              >
                {lang}
              </button>
            ))}

          </div>

          <button onClick={() => {
            setReps(0);
            setScreen("camera");
          }}>
            Launch movement lab →
          </button>

        </main>
      )}

      {screen === "camera" && (
        <main className="content">

          <span className="tag">
            03 / MOVEMENT LAB
          </span>

          <h2>Your movement. Decoded.</h2>

          <p>
            Real-time pose tracking and repetition analysis.
          </p>

          <div className="dashboard-grid">

            {/* LEFT SIDE: CAMERA */}

            <section className="dashboard-panel">

              <span className="dashboard-label">
                CAMERA / POSE TRACKING
              </span>

              <Camera onRep={handleRep} />

            </section>

            {/* RIGHT SIDE: ANALYTICS */}

            <section className="dashboard-panel">

              <div className="rep-counter">

                <h3>COMPLETED REPS</h3>

                <h1>
                  {String(reps).padStart(2, "0")}
                </h1>

                <p>Every rep counts.</p>

              </div>

              <div className="dashboard-info">

                <span className="dashboard-label">
                  CURRENT SESSION
                </span>

                <h3>{exercise}</h3>

                <p>Language: {language}</p>
                <p>Tracking mode: MediaPipe Pose</p>

              </div>

              <div className="dashboard-info">

                <span className="dashboard-label">
                  ◉ PERSONAL BASELINE
                </span>

                <h3>Calibration</h3>

                <p>
                  Personal reference-rep analysis
                  is coming soon.
                </p>

              </div>

              <div className="dashboard-info">

                <span className="dashboard-label">
                  ◈ MOVEMENT COACH
                </span>

                <h3>Training guidance</h3>

                <p>
                  Move slowly and comfortably.
                  Keep your full body visible
                  throughout the session.
                </p>

              </div>

              <button
                style={{
                  width: "100%",
                  background: "#FF6A3D",
                  color: "white"
                }}
                onClick={() => setScreen("results")}
              >
                ■ End workout
              </button>

            </section>

          </div>

        </main>
      )}

      {screen === "results" && (
        <main className="content">

          <span className="tag">
            04 / SESSION SUMMARY
          </span>

          <h2>Movement accomplished.</h2>

          <p>Here's a summary of your training session.</p>

          <div className="rep-counter">
            <h3>TOTAL REPETITIONS</h3>
            <h1>{String(reps).padStart(2, "0")}</h1>
            <p>Session completed</p>
          </div>

          <div className="dashboard-info">
            <span className="dashboard-label">
              SESSION REPORT
            </span>

            <h3>{exercise}</h3>
            <p>Completed repetitions: {reps}</p>
            <p>Preferred language: {language}</p>
            <p>Detailed form analysis is coming soon.</p>
          </div>

          <button onClick={() => {
            setReps(0);
            setScreen("home");
          }}>
            Return to dashboard →
          </button>

        </main>
      )}

      <footer>
        RepRadar © 2026 · ENGINEERED FOR BETTER MOVEMENT
      </footer>

    </div>
  );
}

export default App;
