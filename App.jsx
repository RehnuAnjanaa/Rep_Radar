import Camera from "./Camera";
import { useState } from "react";
import "./App.css";

function App() {
  const [screen, setScreen] = useState("home");
  const [exercise, setExercise] = useState("Squat");
  const [language, setLanguage] = useState("English");

  return (
    <div className="app">
      <nav className="navbar">
        <h1>RepRadar<span>.</span></h1>
        <p>Your personal movement coach</p>
      </nav>

      {screen === "home" && (
        <main className="hero">
          <div className="hero-text">
            <span className="tag">MOVE SMARTER</span>
            <h2>Every rep.<br />A better you.</h2>
            <p>
              Track your movements, understand your form
              and build better movement habits with RepRadar.
            </p>
            <button onClick={() => setScreen("exercise")}>
              Start your session →
            </button>
          </div>

          <div className="hero-card">
            <div className="radar">◎</div>
            <h2>YOUR MOVEMENT.</h2>
            <h2>YOUR PROGRESS.</h2>
            <p>One rep at a time.</p>
          </div>
        </main>
      )}

      {screen === "exercise" && (
        <main className="content">
          <span className="tag">STEP 01</span>
          <h2>Choose your exercise</h2>
          <p>Select the movement you want to practise.</p>

          <div className="exercise-grid">
            <button
              className={exercise === "Squat" ? "exercise selected" : "exercise"}
              onClick={() => setExercise("Squat")}
            >
              <span>🏋️</span>
              <h3>Squat</h3>
              <p>Track your squat form</p>
            </button>

            <button
              className={exercise === "Single-leg squat" ? "exercise selected" : "exercise"}
              onClick={() => setExercise("Single-leg squat")}
            >
              <span>🧍</span>
              <h3>Single-leg squat</h3>
              <p>Track balance and control</p>
            </button>
          </div>

          <button onClick={() => setScreen("setup")}>
            Continue →
          </button>
        </main>
      )}

      {screen === "setup" && (
        <main className="content">
          <span className="tag">STEP 02</span>
          <h2>Let's get you ready.</h2>
          <p>Before starting, check your setup.</p>

          <div className="setup-card">
            <h3>📷 Camera setup</h3>
            <p>Place your phone or laptop securely.</p>
            <p>Make sure your full body is visible.</p>
            <p>Use a clear, well-lit space.</p>
          </div>

          <h3>Choose your language</h3>
          <div className="language-row">
            {["English", "தமிழ்"].map((lang) => (
              <button
                key={lang}
                className={language === lang ? "selected" : ""}
                onClick={() => setLanguage(lang)}
              >
                {lang}
              </button>
            ))}
          </div>

          <button onClick={() => setScreen("camera")}>
            Test camera →
          </button>
        </main>
      )}

      {screen === "camera" && (
        <main className="content">
          <span className="tag">STEP 03</span>
          <h2>Camera test</h2>
          <p>Selected exercise: {exercise}</p>
          <p>Language: {language}</p>

          <Camera />

          <button onClick={() => setScreen("home")}>
            Back to home
          </button>
        </main>
      )}

      <footer>
        <p>RepRadar © 2026 · Move better, rep by rep.</p>
      </footer>
    </div>
  );
}

export default App;
