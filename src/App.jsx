import { useState, useEffect, useRef } from 'react';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [taskText, setTaskText] = useState('');
  const [taskTime, setTaskTime] = useState(''); // new time slot state

  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');

  const canvasRef = useRef(null);

  // Load saved data
  useEffect(() => {
    const savedTasks = localStorage.getItem('tasks');
    const savedExpenses = localStorage.getItem('expenses');
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
  }, []);

  // Save data
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
    drawChart();
  }, [expenses]);

  const addTask = () => {
    if (taskText.trim() === '' || taskTime === '') return;
    setTasks([...tasks, { text: taskText, done: false, time: taskTime }]);
    setTaskText('');
    setTaskTime(''); // reset time input
  };

  const toggleTask = (i) => {
    const copy = [...tasks];
    copy[i].done = !copy[i].done;
    setTasks(copy);
  };

  const addExpense = () => {
    if (!amount || !category) return;
    setExpenses([
      ...expenses,
      {
        amount: Number(amount),
        category,
        date: new Date().toLocaleDateString(),
      },
    ]);
    setAmount('');
    setCategory('');
  };

  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Draw simple bar chart
  const drawChart = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (expenses.length === 0) return;

    const categories = {};
    expenses.forEach((e) => {
      if (categories[e.category]) categories[e.category] += e.amount;
      else categories[e.category] = e.amount;
    });

    const keys = Object.keys(categories);
    const values = Object.values(categories);

    const max = Math.max(...values);
    const canvasHeight = canvas.height;
    const canvasWidth = canvas.width;
    const barWidth = canvasWidth / (keys.length * 2);

    keys.forEach((key, i) => {
      const barHeight = (values[i] / max) * (canvasHeight - 20);
      ctx.fillStyle = 'rgba(37, 99, 235, 0.7)';
      ctx.fillRect(
        i * barWidth * 2 + 20,
        canvasHeight - barHeight,
        barWidth,
        barHeight
      );
      ctx.fillStyle = '#000';
      ctx.fillText(key, i * barWidth * 2 + 20, canvasHeight - 5);
      ctx.fillText(
        values[i],
        i * barWidth * 2 + 20,
        canvasHeight - barHeight - 5
      );
    });
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>Task & Expense Tracker</h1>

      <h2>Tasks</h2>
      <input
        placeholder="Enter a task"
        value={taskText}
        onChange={(e) => setTaskText(e.target.value)}
        style={{ marginRight: '10px' }}
      />
      <input
        type="time"
        value={taskTime}
        onChange={(e) => setTaskTime(e.target.value)}
        style={{ marginRight: '10px' }}
      />
      <button onClick={addTask}>Add Task</button>

      <ul>
        {tasks.map((t, i) => (
          <li key={i}>
            <input
              type="checkbox"
              checked={t.done}
              onChange={() => toggleTask(i)}
            />
            <span style={{ marginLeft: '8px' }}>
              {t.text} {t.time && `@ ${t.time}`}
            </span>
          </li>
        ))}
      </ul>

      <h2>Expenses</h2>
      <input
        type="number"
        placeholder="Amount"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <input
        placeholder="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      />
      <button onClick={addExpense}>Add Expense</button>

      <p>Total Expense: ₹{totalExpense}</p>
      <p>Total Entries: {expenses.length}</p>

      <h3>Expense Chart</h3>
      <canvas
        ref={canvasRef}
        width={500}
        height={300}
        style={{ border: '1px solid #ccc' }}
      ></canvas>
    </div>
  );
}
