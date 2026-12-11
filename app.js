// かんたんTODOアプリ
// 授業用の出発点です。わざとシンプルに作ってあります。
// 改善は GitHub の Issue を1つずつ担当して進めてください。

let tasks = [];
let nextId = 1;

const form = document.getElementById('add-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const count = document.getElementById('count');
const searchInput = document.getElementById('search-input');

// 検索キーワード（空ならすべて表示）
let keyword = '';

searchInput.addEventListener('input', () => {
  keyword = searchInput.value.trim();
  render();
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

// 検索キーワードをタイトルに含むか（英字の大文字・小文字は区別しない）
function matchesKeyword(task) {
  return task.title.toLowerCase().includes(keyword.toLowerCase());
}

// 今日の日付を YYYY-MM-DD で返す（toISOString() は UTC なので、日本では朝9時まで前日になる）
function getToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// 期限切れの未完了タスクか（dueDate は Issue 1 で追加される YYYY-MM-DD の文字列。期限なしは対象外）
function isOverdue(task) {
  return !task.done && Boolean(task.dueDate) && task.dueDate < getToday();
}

function render() {
  list.innerHTML = '';

  const visibleTasks = tasks.filter(matchesKeyword);

  visibleTasks.forEach((task) => {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');
    if (isOverdue(task)) li.classList.add('overdue');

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
  if (keyword) count.textContent += ` ／ 検索結果：${visibleTasks.length}件`;
}

render();
