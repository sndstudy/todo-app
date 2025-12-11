document.addEventListener('DOMContentLoaded', () => {
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');

    // Add task
    const addTask = () => {
        const text = todoInput.value.trim();
        if (text === '') return;

        createTodoItem(text);
        todoInput.value = '';
        todoInput.focus();
        checkEmptyState();
    };

    // Create DOM elements for todo item
    const createTodoItem = (text) => {
        const li = document.createElement('li');
        li.className = 'todo-item';

        li.innerHTML = `
            <div class="todo-content">
                <input type="checkbox" class="todo-checkbox" aria-label="完了にする">
                <span class="todo-text">${escapeHtml(text)}</span>
            </div>
            <button class="delete-btn" aria-label="削除">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19 7L18.1327 19.1425C18.0579 20.1891 17.187 21 16.1378 21H7.86224C6.81296 21 5.94208 20.1891 5.86732 19.1425L5 7M10 11V17M14 11V17M15 7V4C15 3.44772 14.5523 3 14 3H10C9.44772 3 9 3.44772 9 4V7M4 7H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
        `;

        // Delete handling
        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => {
            li.classList.add('fade-out');
            li.addEventListener('animationend', () => {
                li.remove();
                checkEmptyState();
            });
        });

        todoList.appendChild(li);
    };

    // Helper: Escape HTML to prevent injection
    const escapeHtml = (unsafe) => {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    };

    // Helper: Toggle empty state
    const checkEmptyState = () => {
        const items = todoList.children;
        const emptyMsg = document.getElementById('empty-msg');
        
        if (items.length === 0) {
            if (!emptyMsg) {
                const msg = document.createElement('div');
                msg.id = 'empty-msg';
                msg.className = 'empty-state';
                msg.textContent = 'タスクはまだありません。新しいタスクを追加しましょう！';
                todoList.appendChild(msg);
            }
        } else if (emptyMsg) {
                emptyMsg.remove();
        }
    };

    // Event Listeners
    addBtn.addEventListener('click', addTask);

    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    // Initial check
    checkEmptyState();
});
