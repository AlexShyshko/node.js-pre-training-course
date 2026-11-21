import React, { useState, useRef } from 'react';
import { Todo } from '../../types';

/**
 * Task 3: AddToDo Component
 * 
 * Theory: React Hooks - useState
 * 
 * React Hooks are functions that allow you to "hook into" React state and lifecycle features
 * from function components. useState is the most fundamental hook for managing component state.
 * 
 * useState Hook:
 * - Returns an array with two elements: [state, setState]
 * - First element is the current state value
 * - Second element is a function to update the state
 * - State updates trigger component re-renders
 * 
 * State Management Best Practices:
 * 1. Never modify state directly (mutate the state object)
 * 2. Always use the setter function provided by useState
 * 3. State updates are asynchronous
 * 4. React batches state updates for performance
 * 5. Use functional updates when new state depends on previous state
 * 
 * Event Handling in React:
 * - Use camelCase for event handlers (onClick, onChange, onSubmit)
 * - Event handlers receive a synthetic event object
 * - Prevent default behavior with event.preventDefault()
 * - Access input values through event.target.value
 * 
 * Key Concepts:
 * - State is component-specific and isolated
 * - State changes cause re-renders
 * - Use controlled components for form inputs
 * - Handle form submission properly
 */
export const AddToDo: React.FC = () => {
    // TODO: Implement the AddToDo component
    // 
    // Requirements:
    // 1. Create a controlled input field for todo title
    // 2. Add a button to submit the new todo
    // 3. Handle form submission (prevent default behavior)
    // 4. Clear the input after adding a todo
    // 5. Don't add empty todos
    // 
    // Example implementation:
    // const [inputValue, setInputValue] = useState('');
    // const [todos, setTodos] = useState<Todo[]>([]);

    const getCheckboxId = (element: Todo): string => {
        return `todo-checkbox-id-${element.id}`;
    }

    const getListStyle = () => {
        return {
                listStyle: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                padding: '0',
                rowGap: '5px'
            } as React.CSSProperties;
    }

    const [inputValue, setInputValue] = useState('');
    const [todos, setTodos] = useState<Todo[]>([]);
    const nextIdRef = useRef(1);

    const getTodoStyle = () => {
        return {
            display: 'flex',
            columnGap: '5px'
        } as React.CSSProperties;
    }

    const getTodoList = todos.map((todo) => {
        return <li key={todo.id} style={getTodoStyle()}>
            <input type="checkbox" id={getCheckboxId(todo)} checked={todo.completed} style={{cursor: 'not-allowed', accentColor: 'gray', opacity: '0.3'}} readOnly/>
            <label htmlFor={getCheckboxId(todo)}>{todo.title} - {todo.completed ? '' : 'not '}completed</label>
        </li>
    });

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmedTitle = inputValue.trim();

        if (!trimmedTitle) {
            return;
        }

        const newTodo: Todo = {
            id: nextIdRef.current++,
            title: trimmedTitle,
            completed: false,
        };

        setInputValue('');
        setTodos((prevTodos) => [...prevTodos, newTodo]);
    };

    return (
        <div>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Add todo"
                    value={inputValue}
                    onChange={(event) => setInputValue(event.target.value)}
                />
                <button type="submit">Add</button>
            </form>

            <ul style={getListStyle()}>{getTodoList}</ul>
        </div>
    );
};

// Run component tests from root
// npm --prefix React-CSS/react-todo-app test -- components.test.tsx --verbose --watchAll=false