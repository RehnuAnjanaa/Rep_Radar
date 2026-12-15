import { playVoice, stopVoice } from "./VoiceCoach";
import Camera from "./Camera";
import { useState, useRef } from "react";
import "./App.css";
import { analyseSession } from "./logic/formAnalysis";

function App() {
  const [screen, setScreen] = useState("home");
  const [exercise, setExercise] = useState("Squat");
  const [language, setLanguage] = useState("English");
  const [reps, setReps] = useState(0);
  const [history, setHistory] = useState([]);
  const historyRef = useRef([]);
  const repNumber = useRef(0);
  const analysis = analyseSession(history);
  const scored = analysis.history.filter(r => r.formMatch != null);
  const best = scored.reduce((b, r) => !b || r.formMatch > b.formMatch ? r : b, null);
  const breakpointRep = scored.find(r => r.rep === analysis.breakpoint);
  const resetSession = () => { setReps(0); repNumber.current = 0; historyRef.current = []; setHistory([]); };
  const steps = ["exercise", "setup", "camera", "results"];

const currentStep = steps.indexOf(screen);

const goBack = () => {
  if (screen === "camera") {
    const confirmExit = window.confirm(
      "Leave this workout? Your current rep count will be reset."
    );

    if (!confirmExit) return;

    resetSession();
  }

  const previousScreen = {
    exercise: "home",
    setup: "exercise",
    camera: "setup",
    results: "setup"
  };

  stopVoice();
   setScreen(previousScreen[screen] || "home");
};

const goHome = () => {
  if (screen === "camera") {
    const confirmExit = window.confirm(
      "End your current workout and return to the dashboard?"
    );

    if (!confirmExit) return;
  }

  resetSession();
  stopVoice();
   setScreen("home");
};
  const handleRep = (data) => {
    repNumber.current += 1;
    setReps(repNumber.current);
    if (!data || ![data.minAngle,data.maxAngle,data.range,data.duration].every(Number.isFinite) || data.duration <= 0) {
      playVoice("rep_complete", language); return;
    }
    const before = analyseSession(historyRef.current);
    const next = [...historyRef.current, { ...data, rep: repNumber.current }];
    historyRef.current = next;
    setHistory(next);
    const after = analyseSession(next);
    if (before.breakpoint == null && after.breakpoint != null) playVoice("rep_complete", language);
    else if (next.length === 3) playVoice("reference", language);
    else playVoice("rep_complete", language);
  };

  return (
    <div className="app">

      <nav className="navbar">
        <h1>RepRadar<span>.</span></h1>
        <p>AI MOVEMENT INTELLIGENCE</p>
      </nav>

      {screen !== "home" && (
  <div className="navigation-bar">

    <div className="navigation-actions">

      <button
        className="navigation-button"
        onClick={goBack}
      >
        ← Go back
      </button>

      <button
        className="navigation-button"
        onClick={goHome}
      >
        ⌂ Dashboard
      </button>

    </div>

    <div className="step-progress">

      {["Movement", "Setup", "Workout", "Results"].map(
        (label, index) => (
          <div
            key={label}
            className={`progress-step ${
              index <= currentStep ? "active" : ""
            }`}
          >
            <div className="progress-line"></div>

            <span>
              0{index + 1} / {label}
            </span>
          </div>
        )
      )}

    </div>

  </div>
)}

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
              className={
                exercise === "Lunges"
                  ? "exercise selected"
                  : "exercise"
              }
              onClick={() => setExercise("Lunges")}
            >
              <span>🦵</span>
              <h3>Lunges</h3>
              <p>
                Track repetitions and knee movement.
              </p>
              <p style={{
                color: "#42E8D1",
                fontSize: "11px"
              }}>
                STATIONARY LUNGE TRACKING
              </p>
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

            <p>Selected movement: {exercise}</p>

            <p>01 — Position your device securely.</p>
            <p>02 — Keep your entire body visible.</p>
            <p>03 — Use a clear, well-lit space.</p>

            {exercise === "Squat" ? (
              <>
                <p>04 — Stand sideways to the camera.</p>
                <p>05 — Keep your hip, knee and ankle visible.</p>
              </>
            ) : (
              <>
                <p>04 — Stand sideways to the camera.</p>
                <p>05 — Begin in a comfortable split stance.</p>
                <p>06 — Keep both legs visible throughout.</p>
              </>
            )}

          </div>

          
<h3>Preferred voice language</h3>
<div className="language-row">
  {["English", "Tamil"].map(lang => <button key={lang} className={language === lang ? "selected" : ""} onClick={() => setLanguage(lang)}>{language === lang ? "✓ " : ""}{lang === "Tamil" ? "தமிழ் (Tamil)" : "English"}</button>)}
</div>

<div className="language-notice">

  <div className="language-icon">
    🌐
  </div>

  <div className="language-notice-text">

    <span className="coming-soon">
      COMING SOON
    </span>

    <h4>More languages. More possibilities.</h4>

    <p>
      We're expanding our language support to make
      RepRadar accessible to everyone.
    </p>

  </div>

</div>


          <button onClick={() => {
            resetSession();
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
            {exercise === "Squat"
              ? "Real-time squat tracking and repetition analysis."
              : "Real-time stationary lunge tracking and repetition analysis."}
          </p>

          <div className="dashboard-grid">

            {/* LEFT SIDE: CAMERA */}

            <section className="dashboard-panel">

              <span className="dashboard-label">
                CAMERA / POSE TRACKING
              </span>

              <Camera
                exercise={exercise}
                language={language}
                onRep={handleRep}
              />

            </section>

            {/* RIGHT SIDE: ANALYTICS */}

            <section className="dashboard-panel">

              <div className="rep-counter">

                <h3>COMPLETED REPS</h3>

                <h1>
                  {String(reps).padStart(2, "0")}
                </h1>

                <p>
                  Every rep counts.
                </p>

              </div>

              <div className="dashboard-info">

                <span className="dashboard-label">
                  CURRENT SESSION
                </span>

                <h3>{exercise}</h3>

                <p>Language: {language}</p>
                <p>Tracking mode: MediaPipe Pose</p>

                <p>
                  {exercise === "Squat"
                    ? "Mode: Squat repetition tracking"
                    : "Mode: Stationary lunge repetition tracking"}
                </p>

              </div>

              <div className="dashboard-info">

                <span className="dashboard-label">
                  ◉ PERSONAL BASELINE
                </span>

                <h3>{analysis.baseline ? "Baseline established" : "Calibration"}</h3>

                <p>
                  {Math.min(history.length, 3)}/3 reference reps recorded
                </p>

              </div>

              <div className="dashboard-info">

                <span className="dashboard-label">
                  ◈ MOVEMENT COACH
                </span>

                <h3>Training guidance</h3>
                <p>Form Match: {analysis.history.at(-1)?.formMatch == null ? "--" : `${analysis.history.at(-1).formMatch}%`}</p>
                <p>Breakpoint: {analysis.breakpoint == null ? "Not detected" : `Rep ${analysis.breakpoint} — consider resting`}</p>

                {exercise === "Squat" ? (
                  <>
                    <p>Move slowly and comfortably.</p>
                    <p>Keep your full body visible.</p>
                    <p>Return to standing between repetitions.</p>
                  </>
                ) : (
                  <>
                    <p>Maintain a comfortable split stance.</p>
                    <p>Lower and rise with control.</p>
                    <p>Keep both legs visible to the camera.</p>
                  </>
                )}

              </div>

              <button
                style={{
                  width: "100%",
                  background: "#FF6A3D",
                  color: "white"
                }}
                onClick={() => { playVoice("finish", language); setScreen("results"); }}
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

            <h1>
              {String(reps).padStart(2, "0")}
            </h1>

            <p>Session completed</p>

          </div>

          <div className="dashboard-info">

            <span className="dashboard-label">
              SESSION REPORT
            </span>

            <h3>{exercise}</h3>

            <p>
              Completed repetitions: {reps}
            </p>

            <p>Preferred language: {language}</p>

            <p>
              Analysed repetitions: {history.length} / {reps}
            </p>

          </div>

          <div className="dashboard-info">
            <span className="dashboard-label">MOVEMENT CONSISTENCY</span>
            <p>First three measured reps establish your reference. Scores begin after calibration.</p>
            {scored.length === 0 ? <p>No scored repetitions yet.</p> : (
              <div className="consistency-chart">
                {scored.map(r => <div className="consistency-row" key={r.rep}>
                  <span>Rep {r.rep}</span>
                  <div className="consistency-track"><div style={{width: `${r.formMatch}%`, background: r.formMatch < 75 ? "#FF6A3D" : "#42E8D1"}} /></div>
                  <strong>{r.formMatch}%</strong>
                </div>)}
              </div>
            )}
            <p>Breakpoint: {analysis.breakpoint == null ? "Not detected" : `Rep ${analysis.breakpoint}`}</p>
            <p>Prototype rule: two consecutive measured reps below 75%.</p>
          </div>
          <div className="dashboard-info">
            <span className="dashboard-label">BEST MATCH VS BREAKPOINT</span>
            <p>Best scored rep: {best ? `Rep ${best.rep} · ${best.formMatch}% · ${Math.round(best.minAngle)}° minimum knee angle · ${best.duration.toFixed(1)}s` : "Not available"}</p>
            <p>Breakpoint rep: {breakpointRep ? `Rep ${breakpointRep.rep} · ${breakpointRep.formMatch}% · ${Math.round(breakpointRep.minAngle)}° minimum knee angle · ${breakpointRep.duration.toFixed(1)}s` : "Not detected"}</p>
            <p>Form Match measures similarity to your reference, not clinical form quality.</p>
          </div>

          <button onClick={() => {
            resetSession();
            stopVoice();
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
