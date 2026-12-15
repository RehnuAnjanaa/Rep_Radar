# 🎯 RepRadar — Every Rep. A Better You.

### AI-Powered Movement Intelligence & Personalized Voice Coaching

> **Your movement. Your progress. Your personal AI movement coach.**

## 🌐 About RepRadar

RepRadar is an AI-powered movement analysis and exercise coaching web application that combines computer vision, personalized movement analytics and intelligent voice guidance to help users better understand their exercise performance.

Unlike conventional fitness applications that focus primarily on counting repetitions, RepRadar aims to understand how movement patterns change throughout a workout.

Using real-time pose estimation, RepRadar establishes a personalized movement baseline, compares subsequent repetitions and identifies sustained changes in movement consistency.

All of this is designed to work using a standard webcam, without requiring specialized wearable devices or motion-tracking equipment.

---

## 💡 The Problem

Traditional fitness tracking applications often focus on:

- Number of repetitions completed
- Workout duration
- Calories burned
- Exercise frequency

However, these metrics do not necessarily reflect how consistently a person performs an exercise.

Users exercising independently may struggle to recognize changes in their movement patterns throughout a workout.

RepRadar addresses this gap by making personalized movement analysis more accessible, interactive and understandable.

---

## 🚀 Our Solution

RepRadar transforms an ordinary webcam into an interactive movement analysis system.

The application combines:

- Real-time computer vision
- Automatic repetition tracking
- Personalized reference movement calibration
- Movement consistency scoring
- Breakpoint detection
- AI-generated voice coaching
- Interactive workout analytics

Rather than comparing every individual against a single universal movement standard, RepRadar compares subsequent movements against the user's own reference repetitions.

---

## ✨ Core Features

### 📷 Real-Time Pose Estimation

Powered by Google MediaPipe, RepRadar detects human body landmarks through a live camera feed and displays a real-time skeletal overlay.

The system tracks 33 body landmarks to extract relevant movement measurements.

### 🏋️ Exercise Tracking

The prototype supports:

- Squats
- Stationary lunges

Exercise-specific knee-angle thresholds are used to identify movement stages and completed repetitions.

### 🔢 Automatic Repetition Counting

RepRadar monitors transitions between upright and lowered movement positions to automatically count completed repetitions.

### 📐 Joint Angle Analysis

The application analyses movement measurements including:

- Left knee angle
- Right knee angle
- Minimum knee angle
- Maximum knee angle
- Range of motion
- Repetition duration

### 🎯 Personalized Baseline Calibration

The first three successfully measured repetitions establish a personal movement reference.

Subsequent repetitions are compared against this reference to identify changes in movement consistency.

### 📊 Form Match Score

RepRadar calculates a personalized Form Match score using:

| Measurement | Weight |
|---|---:|
| Movement depth | 50% |
| Range of motion | 30% |
| Repetition duration | 20% |

The score represents similarity to the user's personal movement baseline rather than a clinical assessment of exercise correctness.

### ⚡ Breakpoint Detection

RepRadar identifies sustained changes in movement consistency.

In the current prototype, two consecutive repetitions with Form Match scores below 75% trigger a breakpoint alert.

This helps users recognize when their movement pattern has changed and consider taking a short rest.

### 🎙️ AI Voice Coaching — ElevenLabs

RepRadar incorporates ElevenLabs-generated voice guidance to create a more natural and interactive workout experience.

The voice coaching experience is designed to support:

- Welcome messages
- Camera positioning instructions
- Workout preparation
- Calibration guidance
- Exercise encouragement
- Movement-change notifications
- Session completion messages

Prerecorded voice clips reduce runtime API dependency and help deliver responsive audio guidance.

### 📈 Interactive Analytics Dashboard

RepRadar provides a dedicated movement laboratory featuring:

- Live camera feed
- Real-time skeletal tracking
- Completed repetition counter
- Live knee-angle measurements
- Personal baseline progress
- Form Match percentage
- Breakpoint monitoring
- Session summary
- Movement consistency visualization
- Best-match and breakpoint repetition comparison

### 🌍 Language Accessibility

English-first voice guidance with a scalable architecture for future multilingual support, including Tamil and additional regional languages.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Interactive frontend |
| Vite | Development and build environment |
| JavaScript | Application and movement analysis logic |
| CSS3 | Responsive dashboard and visual design |
| Google MediaPipe | Real-time human pose estimation |
| Pose Landmarker Lite | Lightweight body landmark detection |
| ElevenLabs | AI-generated voice coaching |
| WebRTC / MediaDevices API | Live webcam access |
| HTML Canvas | Real-time skeletal visualization |

---

## 🧠 AI Model — Pose Landmarker Lite

RepRadar uses the MediaPipe Pose Landmarker Lite model:

**`pose_landmarker_lite.task`**

This lightweight machine learning model enables real-time human pose estimation directly within the browser.

### Model capabilities

- Detection of 33 human body landmarks
- Real-time video processing
- Body landmark coordinate estimation
- Landmark visibility estimation
- Lightweight inference suitable for browser-based applications

The model is stored locally inside the project:

`public/models/pose_landmarker_lite.task`

The model is loaded using the MediaPipe Tasks Vision library, allowing movement analysis to take place on the user's device.

**Official model download:**

[Download pose_landmarker_lite.task](https://storage.googleapis.com/mediapipe-models
