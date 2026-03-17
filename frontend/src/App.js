import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const API_BASE = process.env.REACT_APP_API_BASE_URL || "";

  const [form, setForm] = useState({
    name: "",
    email: "",
    taskTitle: "",
    description: "",
    priority: "Low"
  });

  const [tasks, setTasks] = useState([]);

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/tasks`);

      if (!res.ok) {
        throw new Error("Failed to fetch tasks");
      }

      const data = await res.json();
      setTasks(data);

    } catch (err) {
      console.error("Error fetching tasks:", err);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      const res = await fetch(`${API_BASE}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      if (!res.ok) {
        throw new Error("Failed to submit task");
      }

      setForm({
        name: "",
        email: "",
        taskTitle: "",
        description: "",
        priority: "Low"
      });

      fetchTasks();

    } catch (err) {
      console.error("Error submitting task:", err);
    }
  };

  return (
    <div className="container">

      <h1>Task Manager</h1>

      <form onSubmit={handleSubmit}>

        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <input
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          name="taskTitle"
          placeholder="Task Title"
          value={form.taskTitle}
          onChange={handleChange}
          required
        />

        <input
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />

        <select
          name="priority"
          value={form.priority}
          onChange={handleChange}
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>

        <button type="submit">Add Task</button>

      </form>

      <h2>Submitted Tasks</h2>

      <table>

        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Task</th>
            <th>Priority</th>
          </tr>
        </thead>

        <tbody>
          {tasks.map((task, index) => (
            <tr key={index}>
              <td>{task.name}</td>
              <td>{task.email}</td>
              <td>{task.taskTitle}</td>
              <td>{task.priority}</td>
            </tr>
          ))}
        </tbody>

      </table>

    </div>
  );
}

export default App;
