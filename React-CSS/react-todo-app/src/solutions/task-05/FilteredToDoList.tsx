import React, { useState, useRef } from 'react';
import { Todo } from '../../types';

/**
 * Task 5: FilteredToDoList Component
 * 
 * Theory: Derived State and Computed Values
 * 
 * In React, you often need to compute values based on your state. These are called "derived state"
 * or "computed values" and should be calculated during render rather than stored in state.
 * 
 * Why Use Derived State:
 * 1. Avoids state synchronization issues
 * 2. Reduces complexity by having a single source of truth
 * 3. Automatically updates when source data changes
 * 4. Prevents stale state bugs
 * 
 * Common Derived State Patterns:
 * 
 * Filtering:
 * - const activeTodos = todos.filter(todo => !todo.completed)
 * - const completedTodos = todos.filter(todo => todo.completed)
 * 
 * Searching:
 * - const filteredTodos = todos.filter(todo => 
 *     todo.title.toLowerCase().includes(searchTerm.toLowerCase())
 *   )
 * 
 * Sorting:
 * - const sortedTodos = [...todos].sort((a, b) => a.title.localeCompare(b.title))
 * 
 * Aggregations:
 * - const completedCount = todos.filter(todo => todo.completed).length
 * - const totalCount = todos.length
 * 
 * Multiple Filters:
 * - Use multiple filter conditions or combine them
 * - Consider using useMemo for expensive computations
 * 
 * Key Concepts:
 * - Calculate derived values during render
 * - Don't store computed values in state
 * - Use useMemo for expensive calculations
 * - Keep state minimal and derive the rest
 */
export const FilteredToDoList: React.FC = () => {
    // TODO: Implement the FilteredToDoList component
    // 
    // Requirements:
    // 1. Display a list of todos with add functionality
    // 2. Add filter buttons: "All", "Active", "Completed"
    // 3. Filter todos based on selected filter
    // 4. Use derived state for filtered results
    // 5. Add complete functionality for todos
    // 
    // Example implementation:
    // const [todos, setTodos] = useState<Todo[]>([]);
    // const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
    // 
    // const filteredTodos = todos.filter(todo => {
    //   if (filter === 'active') return !todo.completed;
    //   if (filter === 'completed') return todo.completed;
    //   return true; // 'all' case
    // });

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
            <ul style={getListStyle()}>{getTodoList()}</ul>
        </div>
    );
};

// Run component tests from root
// npm --prefix React-CSS/react-todo-app test -- components.test.tsx --verbose --watchAll=false