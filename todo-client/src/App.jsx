import React, { useState, useEffect } from 'react';
import TodoForm from './components/TodoForm';
import TodoItem from './components/TodoItem';
import FilterBar from './components/FilterBar';
import { todoAPI } from './services/api';

function App() {
  const [todos, setTodos] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [isLoading, setIsLoading] = useState(false); // Trạng thái chờ

  // Hàm tải dữ liệu từ Backend
  const fetchTodos = async () => {
    setIsLoading(true);
    try {
      const response = await todoAPI.getAll(search, filter);
      if (response.data.success) {
        setTodos(response.data.data);
      }
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Tự động chạy lại fetchTodos mỗi khi search hoặc filter thay đổi
  useEffect(() => {
    fetchTodos();
  }, [search, filter]);

  const handleAddTodo = async (title) => {
    try {
      await todoAPI.create(title);
      fetchTodos(); // Tải lại danh sách sau khi thêm
    } catch (error) {
      alert(error.response?.data?.message || "Lỗi khi thêm công việc");
    }
  };

  const handleToggle = async (id, currentStatus) => {
    try {
      await todoAPI.toggle(id, currentStatus);
      fetchTodos();
    } catch (error) {
      console.error("Lỗi khi cập nhật:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa?')) return;
    try {
      await todoAPI.delete(id);
      fetchTodos();
    } catch (error) {
      console.error("Lỗi khi xóa:", error);
    }
  };

  return (
    <div className="app-container">
      <h1>Quản lý công việc</h1>
      
      <FilterBar 
        search={search} 
        onSearchChange={setSearch} 
        filter={filter} 
        onFilterChange={setFilter} 
      />

      <TodoForm onAdd={handleAddTodo} />

      {/* Hiển thị Loading hoặc Danh sách */}
      {isLoading ? (
        <p style={{textAlign: 'center', color: 'var(--primary-color)'}}>Đang tải dữ liệu...</p>
      ) : (
        <ul className="todo-list">
          {todos.length === 0 ? <p style={{textAlign: 'center'}}>Không có công việc nào!</p> : null}
          {todos.map(todo => (
            <TodoItem 
              key={todo.id} 
              todo={todo} 
              onToggle={(id) => handleToggle(id, todo.completed)} 
              onDelete={handleDelete} 
            />
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;