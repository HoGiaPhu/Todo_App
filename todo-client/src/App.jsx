import React, { useState } from "react";
import TodoForm from "./components/TodoForm";
import TodoItem from "./components/TodoItem";

function App() {
  const [todos, setTodos] = useState([
    { id: '1', title: 'Thiết kế giao diện UI/UX', completed: true },
    { id: '2', title: 'Tích hợp API Backend', completed: false }
  ]);

  const handleAddTodo = (title) => {
    const newTodo = { id: Date.now().toString(), title, completed: false };
    setTodos([...todos, newTodo]);
  };

  const handleToggle = (id) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const handleDelete = (id) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  return (
    <div className="app-container">
      <h1>Quản lý công việc</h1>
      
      <TodoForm onAdd={handleAddTodo} />

      <ul className="todo-list">
        {todos.length === 0 ? <p style={{textAlign: 'center'}}>Không có công việc nào!</p> : null}
        {todos.map(todo => (
          <TodoItem 
            key={todo.id} 
            todo={todo} 
            onToggle={handleToggle} 
            onDelete={handleDelete} 
          />
        ))}
      </ul>
    </div>
  );
}

export default App;