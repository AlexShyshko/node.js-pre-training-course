import React, { useState } from 'react';
import { Todo } from '../../types';
import { TodoItemProps } from '../../types';
import styles from './CompletedTodo.module.css';

/**
 * Task 7: StyledToDoItem Component
 * 
 * Theory: CSS-in-JS and Styling in React
 * 
 * React provides several approaches for styling components. Each has its own advantages and use cases.
 * Understanding these patterns helps you choose the right styling solution for your project.
 * 
 * Styling Approaches in React:
 * 
 * 1. CSS Modules:
 *    - Scoped CSS classes to prevent conflicts
 *    - Import CSS files as objects
 *    - Example: import styles from './Component.module.css'
 *    - Usage: <div className={styles.container}>
 * 
 * 2. Inline Styles:
 *    - JavaScript objects with camelCase properties
 *    - Good for dynamic styles based on props/state
 *    - Example: style={{ color: 'red', fontSize: '16px' }}
 * 
 * 3. CSS-in-JS Libraries:
 *    - styled-components, emotion, etc.
 *    - Dynamic styles based on props
 *    - Example: const StyledButton = styled.button`
 *      background: ${props => props.primary ? 'blue' : 'gray'};
 *    `;
 * 
 * 4. Regular CSS:
 *    - Global styles or component-specific files
 *    - Simple but can cause naming conflicts
 *    - Use BEM or other naming conventions
 * 
 * Conditional Styling Patterns:
 * 
 * 1. Conditional Classes (CSS Modules):
 *    - className={`${styles.todoItem} ${isCompleted ? styles.completed : ''}`}
 *    - className={isCompleted ? `${styles.todoItem} ${styles.completed}` : styles.todoItem}
 * 
 * 2. Conditional Inline Styles:
 *    - style={{ textDecoration: isCompleted ? 'line-through' : 'none' }}
 * 
 * 3. Dynamic CSS Variables:
 *    - style={{ '--opacity': isCompleted ? '0.5' : '1' }}
 * 
 * Key Concepts:
 * - Choose styling approach based on project needs
 * - Consider maintainability and team preferences
 * - Use CSS Modules for component-scoped styles
 * - Keep styles close to components
 */
export const StyledToDoItem: React.FC<TodoItemProps> = ({ todo }) => {
    // TODO: Implement the StyledToDoItem component
    // 
    // Requirements:
    // 1. Display the todo title and completion status
    // 2. Apply different styles for completed vs active todos
    // 3. Use CSS classes for styling
    // 4. Make the component visually appealing
    // 5. Handle different completion states gracefully
    // 
    // Example implementation:
    // const itemClass = `${styles.todoItem} ${todo.completed ? styles.completed : ''}`;
    //
    // CSS module classes available (see ./CompletedTodo.module.css):
    // styles.todoItem { /* base styles */ }
    // styles.completed { /* completed styles */ }

    const [todoItem, setTodoItem] = useState<Todo>(todo);

    const getCheckboxId = (element: Todo): string => {
        return `todo-checkbox-id-${element.id}`;
    }

    const handleCompletion = (todo: Todo) => {
        setTodoItem((prevTodo) => {
            return {...prevTodo, completed: !prevTodo.completed};
        })
    }

    const getTodoStyle = () => {
        return {
            display: 'flex',
            columnGap: '5px'
        } as React.CSSProperties;
    }

    const getTodoCheckboxStyle = () => {
        return {
            cursor: 'not-allowed',
            accentColor: 'gray',
            opacity: '0.3'
        } as React.CSSProperties;
    }

    return (
        <div key={todoItem.id} style={getTodoStyle()} className={todoItem.completed ? `${styles.todoItem} ${styles.completed}` : styles.todoItem}>
            <input type="checkbox" id={getCheckboxId(todoItem)} checked={todoItem.completed} style={getTodoCheckboxStyle()} readOnly/>
            <label htmlFor={getCheckboxId(todoItem)}><span>{todoItem.title}</span> - <span>{todoItem.completed ? '' : 'not '}completed</span></label>
            {
                todoItem.completed ? 
                    <span><button type='button' onClick={() => handleCompletion(todoItem)}>Reopen</button></span>
                    :
                    <button type='button' onClick={() => handleCompletion(todoItem)}>Complete</button>
            }       
        </div>
    );
};

// Run component tests from root
// npm --prefix React-CSS/react-todo-app test -- components.test.tsx --verbose --watchAll=false