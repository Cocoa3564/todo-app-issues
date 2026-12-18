// かんたんTODOアプリ
// 授業用の出発点です。わざとシンプルに作ってあります。
// 改善は GitHub の Issue を1つずつ担当して進めてください。

let tasks = [];
let nextId = 1;
let currentFilter = 'all';

const form = document.getElementById('add-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const count = document.getElementById('count');
const filterButtons = document.querySelectorAll('.filter-button');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    render();
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = input.value.trim();
  if (!title) return;

  tasks.push({ id: nextId, title: title, done: false });
  nextId += 1;
  input.value = '';
  render();
});

function render() {
  list.innerHTML = '';

  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === 'active') return !task.done;
    if (currentFilter === 'completed') return task.done;
    return true;
  });

  filterButtons.forEach((button) => {
    const isSelected = button.dataset.filter === currentFilter;
    button.classList.toggle('active', isSelected);
    button.setAttribute('aria-pressed', String(isSelected));
  });

  visibleTasks.forEach((task) => {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.done;
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      render();
    });

    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = task.title;

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';
    deleteButton.addEventListener('click', () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      render();
    });

    li.append(checkbox, span, deleteButton);
    list.appendChild(li);
  });

  const doneCount = tasks.filter((t) => t.done).length;
  count.textContent = `タスク：${tasks.length}件 ／ 完了：${doneCount}件`;
}

render();
