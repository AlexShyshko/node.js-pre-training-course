import React, { useState, useRef } from 'react';
import { Todo } from '../../types';

/**
 * Task 4: CompleteToDoList Component
 * 
 * Theory: State Updates and Immutability
 * 
 * React state updates must be immutable. This means you cannot directly modify the existing state
 * object or array. Instead, you must create a new object/array with the updated values.
 * 
 * Why Immutability Matters:
 * 1. React uses reference equality to determine if state has changed
 * 2. Direct mutations don't trigger re-renders
 * 3. It enables time-travel debugging and undo/redo features
 * 4. It makes state changes predictable and traceable
 * 
 * Common State Update Patterns:
 * 
 * For Arrays:
 * - Adding: [...array, newItem]
 * - Removing: array.filter(item => item.id !== id)
 * - Updating: array.map(item => item.id === id ? {...item, updated: true} : item)
 * 
 * For Objects:
 * - Updating: {...object, newProperty: value}
 * - Nested updates: {...object, nested: {...object.nested, updated: true}}
 * 
 * Event Handling with Parameters:
 * - Use arrow functions to pass parameters to event handlers
 * - Example: onClick={() => handleClick(id)}
 * - Or use bind: onClick={handleClick.bind(null, id)}
 * 
 * Key Concepts:
 * - Always create new objects/arrays when updating state
 * - Use spread operator (...) for shallow copies
 * - Consider using libraries like Immer for complex updates
 * - Think about state structure before implementing
 */
export const CompleteToDoList: React.FC = () => {
    // TODO: Implement the CompleteToDoList component
    // 
    // Requirements:
    // 1. Display a list of todos with add functionality
    // 2. Add a "Complete" button for each todo
    // 3. When clicked, mark the todo as completed
    // 4. Use immutable state updates
    // 5. Show completion status for each todo
    // 
    // Example state structure:
    // const [todos, setTodos] = useState<Todo[]>([]);
    // 
    // Example update function:
    // const markCompleted = (id: number) => {
    //   setTodos(todos.map(todo => 
    //     todo.id === id ? {...todo, completed: true} : todo
    //   ));
    // };

    const [inputValue, setInputValue] = useState('');
    const [todos, setTodos] = useState<Todo[]>([]);
    const nextIdRef = useRef(1);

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

    const handleCompletion = (todo: Todo) => {
        setTodos((prevTodos) => {
            const todoIndex = prevTodos.indexOf(todo);
            if (todoIndex === -1) {
                    return prevTodos;
            }
            return prevTodos.slice(0, todoIndex).concat({...todo, completed: !todo.completed}, prevTodos.slice(todoIndex + 1));
        })
    }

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
            {
                todo.completed ? 
                    <button type='button' onClick={() => handleCompletion(todo)}>Reopen</button>
                    :
                    <button type='button' onClick={() => handleCompletion(todo)}>Complete</button>
            }       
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