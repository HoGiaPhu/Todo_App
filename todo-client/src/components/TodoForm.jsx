import React, { useState } from "react";

const TodoForm = ({ onAdd }) => {
    const [title, setTitle] = useState("");
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) {
            alert("Please enter a title for the todo item.");
            return;
        }
        onAdd(title);
        setTitle('');
    };


return (
    <form className="todo-form" onSubmit={handleSubmit}>
        <input
            type="text"
            placeholder="Add new todo..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            />
        <button type="submit">Add</button>
    </form>
    );
};

export default TodoForm;