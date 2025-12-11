document.addEventListener('DOMContentLoaded', () => {
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');

    // State
    let todos = [];

    // Load from LocalStorage
    const loadTodos = () => {
        const stored = localStorage.getItem('todo-app-data');
        if (stored) {
            try {
                todos = JSON.parse(stored);
            } catch (e) {
                console.error('Failed to parse todos', e);
                todos = [];
            }
        }
        renderTodos();
    };

    // Save to LocalStorage
    const saveTodos = () => {
        localStorage.setItem('todo-app-data', JSON.stringify(todos));
        checkEmptyState();
    };

    // Render all todos
    const renderTodos = () => {
        todoList.innerHTML = '';
        todos.forEach(todo => {
            const el = createTodoElement(todo);
            todoList.appendChild(el);
        });
        checkEmptyState();
    };

    // Add task
    const addTask = () => {
        const text = todoInput.value.trim();
        if (text === '') return;

        const newTodo = {
            id: Date.now(),
            text: text,
            completed: false
        };

        todos.push(newTodo);
        saveTodos();
        
        // Optimistic update (append directly to avoid full re-render flash)
        const el = createTodoElement(newTodo);
        todoList.appendChild(el);
        
        todoInput.value = '';
        todoInput.focus();
        checkEmptyState();
    };

    // Create DOM element from todo object
    const createTodoElement = (todo) => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        li.dataset.id = todo.id;

        li.innerHTML = `
            <div class="todo-content">
                <input type="checkbox" class="todo-checkbox" aria-label="完了にする" ${todo.completed ? 'checked' : ''}>
                <span class="todo-text ${todo.completed ? 'completed' : ''}">${escapeHtml(todo.text)}</span>
            </div>
            <div class="actions">
                <button class="edit-btn" aria-label="編集" ${todo.completed ? 'disabled' : ''}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        <path d="M18.5 2.50001C18.8978 2.10219 19.4374 1.87869 20 1.87869C20.5626 1.87869 21.1022 2.10219 21.5 2.50001C21.8978 2.89784 22.1213 3.4374 22.1213 4.00001C22.1213 4.56262 21.8978 5.10219 21.5 5.50001L12 15L8 16L9 12L18.5 2.50001Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
                <button class="delete-btn" aria-label="削除">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 7L18.1327 19.1425C18.0579 20.1891 17.187 21 16.1378 21H7.86224C6.81296 21 5.94208 20.1891 5.86732 19.1425L5 7M10 11V17M14 11V17M15 7V4C15 3.44772 14.5523 3 14 3H10C9.44772 3 9 3.44772 9 4V7M4 7H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </div>
        `;

        // Action elements
        const deleteBtn = li.querySelector('.delete-btn');
        const editBtn = li.querySelector('.edit-btn');
        const todoTextSpan = li.querySelector('.todo-text');
        const checkbox = li.querySelector('.todo-checkbox');

        // Checkbox handling
        checkbox.addEventListener('change', () => {
            todo.completed = checkbox.checked;
            saveTodos();
            
            if (todo.completed) {
                todoTextSpan.classList.add('completed');
                editBtn.disabled = true;
            } else {
                todoTextSpan.classList.remove('completed');
                editBtn.disabled = false;
            }
        });

        // Delete handling
        deleteBtn.addEventListener('click', () => {
            li.classList.add('fade-out');
            li.addEventListener('animationend', () => {
                todos = todos.filter(t => t.id !== todo.id);
                saveTodos();
                li.remove();
                checkEmptyState();
            });
        });

        // Edit handling
        editBtn.addEventListener('click', () => {
            const currentText = todo.text;
            const input = document.createElement('input');
            input.type = 'text';
            input.value = currentText;
            input.className = 'edit-input';
            
            // Replace span with input
            todoTextSpan.replaceWith(input);
            input.focus();
            
            // Temporary disable controls
            editBtn.style.display = 'none';
            checkbox.disabled = true;

            const saveEdit = () => {
                const newText = input.value.trim();
                const textToUse = newText === '' ? currentText : newText;
                
                todo.text = textToUse;
                saveTodos();

                todoTextSpan.textContent = textToUse;
                input.replaceWith(todoTextSpan);
                editBtn.style.display = ''; // Restore display
                checkbox.disabled = false;
            };

            const cancelEdit = () => {
                 input.replaceWith(todoTextSpan);
                 editBtn.style.display = '';
                 checkbox.disabled = false;
            };

            input.addEventListener('blur', saveEdit);
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    saveEdit();
                } else if (e.key === 'Escape') {
                    cancelEdit();
                }
            });
        });

        return li;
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
        // Count actual list items, excluding the empty message div itself if present
        const itemCount = todos.length;
        
        if (itemCount === 0) {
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

    // Initial load
    loadTodos();
});

