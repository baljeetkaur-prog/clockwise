import React, { useState, useEffect, useRef } from "react";
import "./Timer.css";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { 
  FaPlay, FaPause, FaRedo, FaCheck, FaUser, FaCalendarAlt,
  FaClock, FaTasks, FaChartPie, FaClipboardCheck
} from "react-icons/fa";

const Timer = () => {
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [timeLeft, setTimeLeft] = useState(focusMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [breaksTaken, setBreaksTaken] = useState(0);
  const timerRef = useRef(null);
  const sound = useRef(new Audio("/audio/alert-369027.mp3"));
  const sessionStartRef = useRef(null);
  const [tasks, setTasks] = useState(() => JSON.parse(localStorage.getItem("tasks")) || []);
  const [taskInput, setTaskInput] = useState("");
  const [currentTaskId, setCurrentTaskId] = useState(null);
  const [userName, setUserName] = useState(localStorage.getItem("userName") || "");
  const todayDate = new Date().toLocaleDateString("en-CA"); 
  useEffect(() => {
    const savedDate = localStorage.getItem("lastUsedDate");
    if (savedDate !== todayDate) {
      localStorage.setItem("lastUsedDate", todayDate);
      localStorage.removeItem("tasks");
      setTasks([]);
      setCurrentTaskId(null);
      setBreaksTaken(0);
      setTimeLeft(focusMinutes * 60);
      setIsBreak(false);
      setIsRunning(false);
    } else {
      localStorage.setItem("lastUsedDate", todayDate);
    }
  }, [todayDate]);
const totalTime = isBreak ? breakMinutes * 60 : focusMinutes * 60;
const progress = (timeLeft / totalTime) * 100;
const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };
  useEffect(() => localStorage.setItem("tasks", JSON.stringify(tasks)), [tasks]);
  useEffect(() => localStorage.setItem("userName", userName), [userName]);
useEffect(() => {
  if (!isRunning) return;

  if (!sessionStartRef.current) {
    sessionStartRef.current = Date.now();
    setTimeLeft(isBreak ? breakMinutes * 60 : focusMinutes * 60);
  }

  const interval = setInterval(() => {
    const totalSeconds = isBreak ? breakMinutes * 60 : focusMinutes * 60;
    const elapsed = Math.floor((Date.now() - sessionStartRef.current) / 1000);
    const newTimeLeft = totalSeconds - elapsed;
    
    if (newTimeLeft <= 0) {
      clearInterval(interval);
      sound.current.currentTime = 0;
      sound.current.play();
      
      // Update task timeSpent if focus session
      if (!isBreak && currentTaskId !== null) {
        const actualFocusTime = Math.floor(elapsed / 60);
        if (actualFocusTime > 0) {
          setTasks(prevTasks =>
            prevTasks.map(t =>
              t.id === currentTaskId
                ? { ...t, timeSpent: t.timeSpent + actualFocusTime }
                : t
            )
          );
        }
      }

      if (isBreak) setBreaksTaken(prev => prev + 1);

      const nextMode = !isBreak;
      setIsBreak(nextMode);
      setTimeLeft(nextMode ? breakMinutes * 60 : focusMinutes * 60);
      setIsRunning(false);
      sessionStartRef.current = null;
    } else {
      setTimeLeft(newTimeLeft);
    }
  }, 1000);

  return () => clearInterval(interval);
}, [isRunning, isBreak, focusMinutes, breakMinutes, currentTaskId]);

  const handleStartPause = () => {
    if (!isBreak && currentTaskId === null) return alert("Please select a task first");

    if (isRunning) {
    } else {
      if (sessionStartRef.current === null) {
        sessionStartRef.current = Date.now();
      }
    }
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    clearInterval(timerRef.current);
    setIsRunning(false);
    setTimeLeft(isBreak ? breakMinutes * 60 : focusMinutes * 60);
    sessionStartRef.current = null;
  };
  useEffect(() => {
    if (isRunning) return;
    setTimeLeft(isBreak ? breakMinutes * 60 : focusMinutes * 60);
  }, [focusMinutes, breakMinutes, isBreak]);

  const addTask = () => {
    if (!taskInput.trim()) return;
    setTasks([...tasks, { id: Date.now(), name: taskInput, timeSpent: 0, completed: false }]);
    setTaskInput("");
  };

  const toggleTaskCompleted = (id) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };
const selectTask = (id) => setCurrentTaskId(id); 
const pieData = tasks
    .filter((t) => t.timeSpent > 0)
    .map((t) => ({ name: t.name, value: t.timeSpent }));
  const COLORS = ["#FF8042", "#00C49F", "#FFBB28", "#AA336A", "#6A5ACD"];

  const endDay = () => {
    setTasks([]);
    setCurrentTaskId(null);
    setBreaksTaken(0);
    setTimeLeft(focusMinutes * 60);
    localStorage.setItem("lastUsedDate", todayDate);
    localStorage.removeItem("tasks");
  };

  const today = new Date().toLocaleDateString();

  return (
    <>
      <header className={`app-header ${isBreak ? "break-mode" : "focus-mode"}`}>
        <div className="container">
          <div className="logo-center">
            <img src="/logo.png" alt="Logo" />
          </div>
        </div>
      </header>
      <div className={`focus-timer ${isBreak ? "break-mode" : "focus-mode"}`}>
        <div className="timer-section">
         <h2><FaClock style={{ marginRight: "8px" }} /> {isBreak ? "Break Time" : "Focus Time"}</h2>
          <div className="progress-container">
            <CircularProgressbar
              value={progress}
              text={formatTime(timeLeft)}
              styles={buildStyles({
                textColor: "#333",
                pathColor: isBreak ? "#4caf50" : "rgb(236,108,29)",
                trailColor: "#e6e6e6",
                textSize: "16px",
              })}
            />
          </div>
          <div className="time-settings">
            <label>
              <FaPlay /> Focus (min):
              <input
                type="number"
                min="1"
                value={focusMinutes}
                onChange={(e) => setFocusMinutes(Number(e.target.value))}
                disabled={isRunning}
              />
            </label>
            <label>
              <FaPause /> Break (min):
              <input
                type="number"
                min="1"
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(Number(e.target.value))}
                disabled={isRunning}
              />
            </label>
          </div>
          <div className="timer-controls">
            <button onClick={handleStartPause}>
              {isRunning ? <FaPause /> : <FaPlay />} {isRunning ? "Pause" : "Start"}
            </button>
            <button onClick={handleReset}>
              <FaRedo /> Reset
            </button>
            <button onClick={endDay}>
              <FaCheck /> End Day
            </button>
          </div>
        </div>
<div className="divider"></div>
        <div className="content-section">
          <div className="task-manager">
           <h3><FaTasks style={{ marginRight: "6px" }} /> Tasks for Today</h3>
            <div className="add-task">
              <input
                type="text"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                placeholder="New task..."
              />
              <button onClick={addTask}>
                <FaCheck /> Add
              </button>
            </div>
         <ul>
  {tasks.map((task) => (
    <li
      key={task.id}
      className={`${currentTaskId === task.id ? "selected-task" : ""} ${
        task.completed ? "completed-task" : ""
      }`}
    >
      <span>
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => toggleTaskCompleted(task.id)}
        />{" "}
        {task.name} - {task.timeSpent} min
      </span>
      {!isBreak && !task.completed && (
        <button onClick={() => selectTask(task.id)}>
          {currentTaskId === task.id ? "Selected" : "Select"}
        </button>
      )}
    </li>
  ))}
</ul>
</div>
          {pieData.length > 0 && (
            <>
              <div className="daily-summary">
               <h3><FaChartPie style={{ marginRight: "6px" }} /> Today's Focus Summary</h3>
               <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
  <PieChart width={200} height={200}>
    <Pie
      data={pieData}
      dataKey="value"
      nameKey="name"
      cx="50%"
      cy="50%"
      outerRadius={80}
      label
    >
      {pieData.map((entry, index) => (
        <Cell key={index} fill={COLORS[index % COLORS.length]} />
      ))}
    </Pie>
    <Tooltip />
  </PieChart>
  <div className="pie-legend">
    {pieData.map((entry, index) => (
      <div key={index} className="legend-item">
        <span
          className="legend-color"
          style={{ backgroundColor: COLORS[index % COLORS.length] }}
        ></span>
        <span className="legend-name">{entry.name}: {entry.value} min</span>
      </div>
    ))}
  </div>
</div>
<p><strong>Total breaks taken: {breaksTaken}</strong></p>
              </div>
 <div className="daily-summary-message">
 <h3><FaClipboardCheck style={{ marginRight: "6px" }} /> Today's Summary</h3>

<p>
  You worked on <strong>{tasks.filter(t => t.timeSpent > 0).length}</strong>{" "}
  {tasks.filter(t => t.timeSpent > 0).length === 1 ? "task" : "tasks"} today.
</p>

<div className="summary-tasks">
  {tasks
    .filter((task) => task.timeSpent > 0)
    .map((task) => (
      <div key={task.id} className="summary-task">
        <span className={`task-name ${task.completed ? "completed" : ""}`}>
          {task.name}
        </span>
        <span className="task-time">{task.timeSpent} min</span>
        {task.completed && <span className="task-badge">Completed</span>}
      </div>
    ))}
</div>
<div className="summary-footer">
    <p>
      <strong>Total breaks taken:</strong> {breaksTaken}
    </p>
    <p>
      <strong>Overall focus time:</strong>{" "}
      {tasks.reduce((acc, t) => acc + t.timeSpent, 0)} min
    </p>
  </div>
</div>
</>
          )}
        </div>
      </div>
      <footer className="app-footer">
  <p>© 2025 All rights reserved by Clockwise</p>
</footer>
    </>
  );
};

export default Timer;