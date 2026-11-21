import React, { useState, useRef } from 'react';
import { Todo } from '../../types';
import styles from '../task-07/CompletedTodo.module.css';

/**
 * Task 10: AddToDoForm Component
 * 
 * Theory: Controlled Components and Form Handling
 * 
 * Controlled components are React components where the form data is handled by the component's state.
 * This gives you full control over the form's behavior and makes it easier to validate and process data.
 * 
 * Controlled vs Uncontrolled Components:
 * 
 * Controlled Components:
 * - Form data is stored in component state
 * - Value is set by state, onChange updates state
 * - Example: <input value={value} onChange={setValue} />
 * - Benefits: Full control, easy validation, predictable behavior
 * 
 * Uncontrolled Components:
 * - Form data is handled by the DOM
 * - Use refs to access form values
 * - Example: <input ref={inputRef} />
 * - Benefits: Less code, better performance for simple forms
 * 
 * Form Handling Best Practices:
 * 
 * 1. Prevent Default Behavior:
 *    - Use event.preventDefault() in onSubmit
 *    - Prevents page reload on form submission
 *    - Example: const handleSubmit = (e) => { e.preventDefault(); }
 * 
 * 2. Input Validation:
 *    - Validate on change or submit
 *    - Show error messages to users
 *    - Disable submit button if form is invalid
 * 
 * 3. Form State Management:
 *    - Track multiple form fields in state
 *    - Use object to store form data
 *    - Example: const [formData, setFormData] = useState({ title: '', description: '' })
 * 
 * 4. Form Submission:
 *    - Handle submission in onSubmit handler
 *    - Process form data
 *    - Clear form after successful submission
 * 
 * Common Form Patterns:
 * 
 * 1. Single Input:
 *    - Track single value in state
 *    - Simple and straightforward
 * 
 * 2. Multiple Inputs:
 *    - Use object to store all form data
 *    - Update specific fields with spread operator
 *    - Example: setFormData({...formData, title: value})
 * 
 * 3. Dynamic Forms:
 *    - Add/remove form fields dynamically
 *    - Use arrays to store multiple items
 * 
 * 4. Form Validation:
 *    - Track validation state separately
 *    - Show/hide error messages
 *    - Disable submit when invalid
 * 
 * Key Concepts:
 * - Use controlled components for complex forms
 * - Always prevent default form submission
 * - Validate input data
 * - Provide user feedback for errors
 * - Clear form after successful submission
 */
export const AddToDoForm: React.FC = () => {
    // TODO: Implement the AddToDoForm component
    // 
    // Requirements:
    // 1. Create a controlled form with input field
    // 2. Add a submit button
    // 3. Handle form submission properly
    // 4. Clear the form after submission
    // 5. Validate that input is not empty
    // 
    // Example implementation:
    // const [title, setTitle] = useState('');
    // const [todos, setTodos] = useState<Todo[]>([]);
    // 
    // const handleSubmit = (e: React.FormEvent) => {
    //   e.preventDefault();
    //   if (!title.trim()) return;
    //   
    //   const newTodo: Todo = {
    //     id: Date.now(),
    //     title: title.trim(),
    //     completed: false
    //   };
    //   
    //   setTodos([...todos, newTodo]);
    //   setTitle('');
    // };

    enum ShowTodos {
        All,
        Active,
        Completed
    }

    const [inputValue, setInputValue] = useState('');
    const [todos, setTodos] = useState<Todo[]>([]);
    const nextIdRef = useRef(1);
    const [toShowTodo, setShowTodo] = useState<ShowTodos>(ShowTodos.All);

    const getCheckboxId = (element: Todo): string => {
        return `todo-checkbox-id-${element.id}`;
    }

    const getSettingsStyle = () => {
        return {
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'center',
            columnGap: '5px',
            margin: '5px auto'
        } as React.CSSProperties;
    }

    const getListStyle = () => {
        return {
            listStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            padding: '0'
        } as React.CSSProperties;
    }

    const getTodoStyle = () => {
        return {
            display: 'flex',
            columnGap: '5px'
        } as React.CSSProperties;
    }

    const getTodoList = (): JSX.Element[] => {

        const filteredTodos = todos.filter((todo) => {
            let showThisTodo = false;

            switch (toShowTodo) {
                case ShowTodos.All:
                    showThisTodo = true;
                    break;
                case ShowTodos.Active:
                    showThisTodo = !todo.completed;
                    break;
                case ShowTodos.Completed:
                    showThisTodo = todo.completed;
                    break;
                default:
                    showThisTodo = false;
                    break;
            }

            return showThisTodo;
        });

        return filteredTodos.map((todo) => {
            return <li key={todo.id} style={getTodoStyle()} className={todo.completed ? `${styles.todoItem} ${styles.completed}` : styles.todoItem}>
                <input type="checkbox" id={getCheckboxId(todo)} checked={todo.completed} style={{cursor: 'not-allowed', accentColor: 'gray', opacity: '0.3'}} readOnly/>
                <label htmlFor={getCheckboxId(todo)}>{todo.title} - {todo.completed ? '' : 'not '}completed</label>
                {
                    todo.completed
                    ? 
                    <button type='button' onClick={() => handleCompletion(todo)}>Reopen</button>
                    :
                    <button type='button' onClick={() => handleCompletion(todo)}>Complete</button>
                }       
            </li>;
        });

    }

    const handleCompletion = (todo: Todo) => {
        setTodos((prevTodos) => {
            const todoIndex = prevTodos.indexOf(todo);
            if (todoIndex === -1) {
                    return prevTodos;
            }
            return prevTodos.slice(0, todoIndex).concat({...todo, completed: !todo.completed}, prevTodos.slice(todoIndex + 1));
        })
    }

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

    const handleShowTodo = (typeToShow: ShowTodos) => {
        setShowTodo(typeToShow);
    };

    return (
        <div>
            <form style={getSettingsStyle()} onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Add todo"
                    value={inputValue}
                    onChange={(event) => setInputValue(event.target.value)}
                />
                <button type="submit">Submit</button>
            </form>
            <div style={getSettingsStyle()}>
                <button type='button' disabled={toShowTodo === ShowTodos.All} onClick={() => handleShowTodo(ShowTodos.All)}>Show All</button>
                <button type='button' disabled={toShowTodo === ShowTodos.Active} onClick={() => handleShowTodo(ShowTodos.Active)}>Show Active</button>
                <button type='button' disabled={toShowTodo === ShowTodos.Completed} onClick={() => handleShowTodo(ShowTodos.Completed)}>Show Completed</button>
            </div>
            <ul style={getListStyle()}>{getTodoList()}</ul>
        </div>
    );
};

// Run component tests from root
// npm --prefix React-CSS/react-todo-app test -- components.test.tsx --verbose --watchAll=false