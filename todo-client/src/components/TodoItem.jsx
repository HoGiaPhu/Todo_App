import React from "react";

const TodoItem = ({todo, ontoggle, onDelete}) =>{
    return (
        <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
            <span>{todo.title} </span>
            <div>
                <button className="btn-toggle"
                onClick={() => ontoggle(todo.id, todo.completed)}>
                    {todo.completed ? 'Undo' : 'Complete'}
                </button>
                <button className="btn-delete"
                onClick={() => onDelete(todo.id)}>
                    Delete
                </button>

            </div>
        </li>
    );

};

export default TodoItem;