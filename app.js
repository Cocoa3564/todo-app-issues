// かんたんTODOアプリ
// 授業用の出発点です。わざとシンプルに作ってあります。
// 改善は GitHub の Issue を1つずつ担当して進めてください。

const savedTasks = JSON.parse(localStorage.getItem('tasks'));
let tasks = Array.isArray(savedTasks) ? savedTasks : [];
let nextId = tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;

// 編集中のタスクのIDと、入力途中の文字（編集中でなければ null）
let editingId = null;
let editingText = '';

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
  localStorage.setItem('tasks', JSON.stringify(tasks));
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

    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-button';
    deleteButton.textContent = '削除';
    deleteButton.addEventListener('click', () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      if (editingId === task.id) editingId = null;
      render();
    });

    if (task.id === editingId) {
      li.append(checkbox, ...createEditControls(task), deleteButton);
    } else {
      const span = document.createElement('span');
      span.className = 'task-text';
      span.textContent = task.title;

      const editButton = document.createElement('button');
      editButton.className = 'edit-button';
      editButton.textContent = '編集';
      editButton.addEventListener('click', () => startEdit(task));

      li.append(checkbox, span, editButton, deleteButton);
    }
    list.appendChild(li);
  });

  // 編集欄があればフォーカスを当てる（検索欄などに入力している間は奪わない）
  const editInput = list.querySelector('.edit-input');
  if (editInput && document.activeElement === document.body) {
    editInput.focus();
  }

  const doneCount = tasks.filter((t) => t.done).length;
  count.textContent = `タスク：${tasks.length}件 ／ 完了：${doneCount}件`;
  if (keyword) count.textContent += ` ／ 検索結果：${visibleTasks.length}件`;
}

function startEdit(task) {
  editingId = task.id;
  editingText = task.title;
  render();
}

function saveEdit(task) {
  const title = editingText.trim();
  // 空文字なら保存せず、元のタイトルのまま編集を続ける
  if (!title) return false;
  task.title = title;
  editingId = null;
  render();
  return true;
}

function cancelEdit() {
  editingId = null;
  render();
}

// 編集中のタスクに表示する「入力欄・保存・キャンセル」を作る
function createEditControls(task) {
  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'edit-input';
  editInput.value = editingText;
  // 他のタスクを操作して再描画されても入力途中の文字が消えないよう保存しておく
  editInput.addEventListener('input', () => {
    editingText = editInput.value;
  });
  editInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      if (!saveEdit(task)) editInput.classList.add('invalid');
    } else if (event.key === 'Escape') {
      cancelEdit();
    }
  });

  const saveButton = document.createElement('button');
  saveButton.className = 'save-button';
  saveButton.textContent = '保存';
  saveButton.addEventListener('click', () => {
    if (!saveEdit(task)) {
      editInput.classList.add('invalid');
      editInput.focus();
    }
  });

  const cancelButton = document.createElement('button');
  cancelButton.className = 'cancel-button';
  cancelButton.textContent = 'キャンセル';
  cancelButton.addEventListener('click', cancelEdit);

  return [editInput, saveButton, cancelButton];
}

render();
