type ID = string | number;

interface Todo {
    userId: ID,
    id: ID,
    title: string,
    completed: boolean,
}

interface User {
    id: ID,
    name: string,
}

// Vars
const todoList = document.getElementById('todo-list');
const userSelect = document.getElementById('user-todo');
const form = document.querySelector('form');
let todos: Todo[] = [];
let users: User[] = [];

// Attach
document.addEventListener('DOMContentLoaded', initApp); // После загрузки DOM-дерева запускаем приложение

form?.addEventListener('submit', handleSubmit);

// Basic ID
function getUserName(userId: ID) {
    const user = users.find(u => u.id === userId);
    return user?.name;
}

function printTodo({id, userId, title, completed}: Todo) {
    const li = document.createElement('li');
    li.className = 'todo-item';
    li.dataset.id = String(id);
    li.innerHTML = `
        <span>${title} <i>by</i> <b>${getUserName(userId)}</b> </span>
    `;
    const status = document.createElement('input');
    status.type = 'checkbox';
    status.checked = completed;
    status.addEventListener('change', handleTodoChange);

    const close = document.createElement('span');
    close.innerHTML = '&times;';
    close.className = 'close';
    close.addEventListener('click', handleTodoRemove)

    li.prepend(status);
    li.append(close);

    todoList?.prepend(li);
}

function createUserOption(user: User) {
    if (userSelect) {
        const option = document.createElement('option');
        option.value = String(user.id);
        option.innerText = user.name;

        userSelect.append(option);
    }
}

function removeTodo(todoId: ID) {
    if (todoList) {
        todos = todos.filter(todo => todo.id !== todoId);

        const todo = todoList?.querySelector(`[data-id="${todoId}"]`);

        if (todo) {
            todo.querySelector('input')?.removeEventListener('change', handleTodoChange);
            todo.querySelector('.close')?.removeEventListener('click', handleTodoRemove);
            todo.remove();
        }
    }
}

function alertError(error: Error) {
    alert(error.message);
}

// Event
function initApp() {
    Promise.all([getAllTodos(), getAllUsers()]).then(values => {
        [todos, users] = values;

        todos.forEach((todo) => printTodo(todo));
        users.forEach((user) => createUserOption(user));
    });
}

function handleSubmit(event: Event) {
    event.preventDefault();

    if (form) {
        createTodo({
            userId: Number(form.user.value),
            title: form.todo.value,
            completed: false,
        });
    }
}

function handleTodoChange(this: HTMLInputElement) {
    if (this.parentElement) {
        const todoId = this.parentElement?.dataset.id;
        const completed = this.checked;

        if (todoId) {
            toggleTodoComplete(todoId, completed);
        }
    }
}

function handleTodoRemove(this: HTMLSpanElement) {
    if (this.parentElement) {
        const todoId = this.parentElement.dataset.id;
        if (todoId) {
            toggleTodoRemove(todoId);
        }
    }
}


// Async
async function getAllTodos(): Promise<Todo[]> {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos');
        const data = await response.json();

        return data;
    } catch(e) {
        if (e instanceof Error) 
            alertError(e);
        return [];
    }
}

async function getAllUsers(): Promise<User[]> {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        const data = await response.json();

        return data;
    } catch(e) {
        if (e instanceof Error) {
            alertError(e);
        }

        return [];
    }
}

async function createTodo(todo: Omit<Todo, 'id'>) {
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/todos', {
            method: 'POST',
            body: JSON.stringify(todo),
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const newTodo = await response.json();

        printTodo(newTodo);
    } catch(e) {
        if (e instanceof Error) {
            alertError(e);
        }
    }
}

async function toggleTodoComplete(todoId: ID, completed: boolean) {
    try {
        const response = await fetch(`https://jsonplaceholder.typicode.com/todos/${todoId}`, {
            method: 'PATCH',
            body: JSON.stringify({
                completed: completed,
            }),
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        console.log(data);

        if (!response.ok) {
            // Error
        }
    } catch(e) {
        if (e instanceof Error) {
            alertError(e);
        }
    }
}

async function toggleTodoRemove(todoId: ID) {
    try {
        const response = await fetch(`https://jsonplaceholder.typicode.com/todos/${todoId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        console.log(data);

        if (response.ok) {
            removeTodo(todoId);
        }
    } catch(e) {
        if (e instanceof Error) {
            alertError(e);
        }
    }
}