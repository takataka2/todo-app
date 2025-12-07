class TodoApp {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.taskIdCounter = 1;
        
        this.initializeElements();
        this.bindEvents();
        this.loadTasks();
        this.render();
    }
    
    initializeElements() {
        this.addTaskForm = document.getElementById('addTaskForm');
        this.taskInput = document.getElementById('taskInput');
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.remainingTasksEl = document.getElementById('remainingTasks');
        this.completedTasksEl = document.getElementById('completedTasks');
        this.clearCompletedBtn = document.getElementById('clearCompleted');
        this.filterButtons = document.querySelectorAll('.filter-btn');
    }
    
    bindEvents() {
        this.addTaskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });
        
        this.clearCompletedBtn.addEventListener('click', () => {
            this.clearCompleted();
        });
        
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const filter = btn.dataset.filter;
                this.setFilter(filter);
            });
        });
        
        // Enter キーでタスク追加
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });
    }
    
    addTask() {
        const text = this.taskInput.value.trim();
        
        if (!text) {
            this.showInputError('タスクを入力してください');
            return;
        }
        
        if (text.length > 200) {
            this.showInputError('タスクは200文字以内で入力してください');
            return;
        }
        
        const task = {
            id: this.generateTaskId(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString(),
            completedAt: null
        };
        
        this.tasks.unshift(task); // 新しいタスクを先頭に追加
        this.taskInput.value = '';
        this.saveTasks();
        this.render();
        
        // 成功フィードバック
        this.showSuccessMessage('タスクが追加されました');
    }
    
    generateTaskId() {
        return this.taskIdCounter++;
    }
    
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            task.completedAt = task.completed ? new Date().toISOString() : null;
            this.saveTasks();
            this.render();
        }
    }
    
    deleteTask(id) {
        const taskElement = document.querySelector(`[data-task-id="${id}"]`);
        
        if (taskElement) {
            taskElement.classList.add('removing');
            
            setTimeout(() => {
                this.tasks = this.tasks.filter(t => t.id !== id);
                this.saveTasks();
                this.render();
            }, 300);
        }
    }
    
    clearCompleted() {
        const completedCount = this.tasks.filter(t => t.completed).length;
        
        if (completedCount === 0) return;
        
        if (confirm(`完了済みの${completedCount}件のタスクを削除しますか？`)) {
            this.tasks = this.tasks.filter(t => !t.completed);
            this.saveTasks();
            this.render();
            this.showSuccessMessage('完了済みのタスクを削除しました');
        }
    }
    
    setFilter(filter) {
        this.currentFilter = filter;
        
        this.filterButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.render();
    }
    
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'pending':
                return this.tasks.filter(t => !t.completed);
            case 'completed':
                return this.tasks.filter(t => t.completed);
            default:
                return this.tasks;
        }
    }
    
    render() {
        const filteredTasks = this.getFilteredTasks();
        
        this.renderTasks(filteredTasks);
        this.updateStats();
        this.updateClearButton();
        this.showEmptyStateIfNeeded(filteredTasks.length === 0);
    }
    
    renderTasks(tasks) {
        if (tasks.length === 0) {
            this.taskList.innerHTML = '';
            return;
        }
        
        this.taskList.innerHTML = tasks.map(task => this.createTaskHTML(task)).join('');
        
        // イベントリスナーを追加
        this.taskList.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.closest('.task-item').dataset.taskId);
                this.toggleTask(taskId);
            });
        });
        
        this.taskList.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const taskId = parseInt(e.target.closest('.task-item').dataset.taskId);
                this.deleteTask(taskId);
            });
        });
    }
    
    createTaskHTML(task) {
        return `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" role="button" tabindex="0" aria-label="${task.completed ? 'タスクを未完了にする' : 'タスクを完了にする'}">
                    <span class="checkmark">✓</span>
                </div>
                <span class="task-text">${this.escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="task-action-btn delete-btn" aria-label="タスクを削除" title="削除">
                        🗑️
                    </button>
                </div>
            </li>
        `;
    }
    
    updateStats() {
        const remainingCount = this.tasks.filter(t => !t.completed).length;
        const completedCount = this.tasks.filter(t => t.completed).length;
        
        this.remainingTasksEl.textContent = remainingCount;
        this.completedTasksEl.textContent = completedCount;
    }
    
    updateClearButton() {
        const completedCount = this.tasks.filter(t => t.completed).length;
        this.clearCompletedBtn.disabled = completedCount === 0;
        this.clearCompletedBtn.textContent = completedCount > 0 
            ? `完了したタスクをクリア (${completedCount})`
            : '完了したタスクをクリア';
    }
    
    showEmptyStateIfNeeded(isEmpty) {
        this.emptyState.classList.toggle('show', isEmpty);
        
        if (isEmpty) {
            let message = 'タスクがありません';
            
            switch (this.currentFilter) {
                case 'pending':
                    message = this.tasks.length > 0 ? 'すべてのタスクが完了しています！' : 'タスクがありません';
                    break;
                case 'completed':
                    message = '完了したタスクがありません';
                    break;
            }
            
            this.emptyState.querySelector('h3').textContent = message;
        }
    }
    
    // ローカルストレージ関連
    saveTasks() {
        try {
            localStorage.setItem('todoapp-tasks', JSON.stringify(this.tasks));
            localStorage.setItem('todoapp-counter', this.taskIdCounter.toString());
        } catch (error) {
            console.error('タスクの保存に失敗しました:', error);
            this.showErrorMessage('タスクの保存に失敗しました');
        }
    }
    
    loadTasks() {
        try {
            const saved = localStorage.getItem('todoapp-tasks');
            const savedCounter = localStorage.getItem('todoapp-counter');
            
            if (saved) {
                this.tasks = JSON.parse(saved);
            }
            
            if (savedCounter) {
                this.taskIdCounter = parseInt(savedCounter);
            } else {
                // 既存のタスクがある場合、カウンターを適切に設定
                const maxId = this.tasks.reduce((max, task) => Math.max(max, task.id || 0), 0);
                this.taskIdCounter = maxId + 1;
            }
        } catch (error) {
            console.error('タスクの読み込みに失敗しました:', error);
            this.tasks = [];
            this.taskIdCounter = 1;
            this.showErrorMessage('タスクの読み込みに失敗しました');
        }
    }
    
    // ユーティリティ関数
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    showInputError(message) {
        this.taskInput.style.borderColor = 'var(--danger-color)';
        this.taskInput.focus();
        
        setTimeout(() => {
            this.taskInput.style.borderColor = '';
        }, 2000);
        
        console.warn(message);
    }
    
    showSuccessMessage(message) {
        console.info(message);
    }
    
    showErrorMessage(message) {
        console.error(message);
    }
}

// キーボードアクセシビリティの向上
document.addEventListener('DOMContentLoaded', () => {
    // アプリを初期化
    window.todoApp = new TodoApp();
    
    // キーボードナビゲーション
    document.addEventListener('keydown', (e) => {
        if (e.target.classList.contains('task-checkbox') && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            e.target.click();
        }
    });
    
    // PWA機能の準備（将来的な拡張のため）
    if ('serviceWorker' in navigator) {
        // サービスワーカーは現在実装しませんが、準備だけしておきます
        console.info('このアプリはPWA化の準備ができています');
    }
});

// エクスポート（モジュール化したい場合に備えて）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TodoApp;
}