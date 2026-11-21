import React, { useState, useEffect, useRef } from 'react';
import { Todo } from '../../types';

/**
 * Task 8: FetchToDos Component
 * 
 * Theory: React Hooks - useEffect and Side Effects
 * 
 * useEffect is a React Hook that lets you perform side effects in function components.
 * Side effects are operations that happen outside of the normal render cycle, such as:
 * - Data fetching
 * - Subscriptions
 * - Manual DOM manipulations
 * - Timers
 * 
 * useEffect Hook Structure:
 * useEffect(() => {
 *   // Side effect code
 *   return () => {
 *     // Cleanup code (optional)
 *   };
 * }, [dependencies]);
 * 
 * useEffect Dependencies:
 * 
 * Empty Array []:
 * - Runs only once after initial render
 * - Good for one-time setup (fetching initial data)
 * - Example: useEffect(() => fetchData(), [])
 * 
 * No Dependencies:
 * - Runs after every render
 * - Usually not what you want
 * - Can cause infinite loops
 * 
 * With Dependencies [dep1, dep2]:
 * - Runs when dependencies change
 * - Good for reactive effects
 * - Example: useEffect(() => fetchData(id), [id])
 * 
 * Data Fetching Patterns:
 * 
 * 1. Loading States:
 *    - Track loading state with useState
 *    - Show loading indicator while fetching
 *    - Handle errors gracefully
 * 
 * 2. Error Handling:
 *    - Catch and handle fetch errors
 *    - Display user-friendly error messages
 *    - Provide retry mechanisms
 * 
 * 3. Cleanup:
 *    - Cancel requests if component unmounts
 *    - Clear timers and subscriptions
 *    - Prevent memory leaks
 * 
 * Key Concepts:
 * - useEffect runs after render
 * - Always consider cleanup for side effects
 * - Use dependencies array to control when effect runs
 * - Handle loading and error states
 */
export const FetchToDos: React.FC = () => {
    // TODO: Implement the FetchToDos component
    // 
    // Requirements:
    // 1. Fetch todos from an API endpoint
    // 2. Display loading state while fetching
    // 3. Handle and display any errors
    // 4. Show the fetched todos in a list
    // 5. Use useEffect for data fetching
    // 
    // Example implementation:
    // const [todos, setTodos] = useState<Todo[]>([]);
    // const [loading, setLoading] = useState(true);
    // const [error, setError] = useState<string | null>(null);
    // 
    // useEffect(() => {
    //   fetch('https://jsonplaceholder.typicode.com/todos')
    //     .then(response => response.json())
    //     .then(data => {
    //       setTodos(data.slice(0, 5)); // Limit to 5 todos
    //       setLoading(false);
    //     })
    //     .catch(err => {
    //       setError(err.message);
    //       setLoading(false);
    //     });
    // }, []);

    enum ShowTodos {
        All,
        Active,
        Completed
    }

    const [inputValue, setInputValue] = useState('');
    const [todos, setTodos] = useState<Todo[]>([]);
    const nextIdRef = useRef(1);
    const [toShowTodo, setShowTodo] = useState<ShowTodos>(ShowTodos.All);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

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
            return <li key={todo.id} style={getTodoStyle()}>
                <input type="checkbox" id={getCheckboxId(todo)} checked={todo.completed} style={{cursor: 'not-allowed', accentColor: 'gray', opacity: '0.3'}} readOnly/>
                <label htmlFor={getCheckboxId(todo)}>{todo.title} - {todo.completed ? '' : 'not '}completed</label>
                {
                    todo.completed ? 
                        <button type='button' onClick={() => handleCompletion(todo)}>Reopen</button>
                        :
                        <button type='button' onClick={() => handleCompletion(todo)}>Complete</button>
                }       
            </li>;
        });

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

    useEffect(() => {
        fetch('https://jsonplaceholder.typicode.com/todos')
        // to test error
        // fetch('https://fake.com/todos')
        .then(response => response.json())
        .then(data => {
            setTodos(data.slice(0, 20));
            setLoading(false);
        })
        .catch(err => {
            setError(err.message);
            setLoading(false);
        });
    }, []);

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
            <div>
                <button type='button' disabled={toShowTodo === ShowTodos.All} onClick={() => handleShowTodo(ShowTodos.All)}>Show All</button>
                <button type='button' disabled={toShowTodo === ShowTodos.Active} onClick={() => handleShowTodo(ShowTodos.Active)}>Show Active</button>
                <button type='button' disabled={toShowTodo === ShowTodos.Completed} onClick={() => handleShowTodo(ShowTodos.Completed)}>Show Completed</button>
            </div>
            {loading && <p>Loading</p>}
            {error && <p style={{ color:'red'}}>Error: {error}</p>}
            {!loading && !error && <ul style={getListStyle()}>{getTodoList()}</ul>}
        </div>
    );
};

// Run component tests from root
// npm --prefix React-CSS/react-todo-app test -- components.test.tsx --verbose --watchAll=false