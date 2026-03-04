/**
 * 游戏主逻辑
 */
class Game {
    constructor() {
        this.board = null;
        this.size = 3;
        this.mode = 'sliding'; // 'sliding' or 'swap'
        this.moves = 0;
        this.timer = new Timer();
        this.imageUrl = '';
        this.isPlaying = false;
        this.imageIndex = 0;
        this.selectedTile = null; // For swap mode
        this.images = [];

        this.initElements();
        this.loadImages().then(() => {
            this.bindEvents();
        });
    }

    /**
     * 动态加载图片列表
     */
    async loadImages() {
        try {
            const response = await fetch('data/images.json');
            const data = await response.json();
            this.images = data.images || [];
        } catch (e) {
            // Fallback to default images if JSON load fails
            this.images = [
                'data/png/image1.png',
                'data/png/image2.png',
                'data/png/image3.png'
            ];
            console.warn('Failed to load images.json, using defaults:', e);
        }
    }

    /**
     * 初始化 DOM 元素引用
     */
    initElements() {
        this.screens = {
            menu: document.getElementById('menu'),
            game: document.getElementById('game'),
            leaderboard: document.getElementById('leaderboard')
        };

        this.boardEl = document.getElementById('board');
        this.timerEl = document.getElementById('timer');
        this.movesEl = document.getElementById('moves');
        this.victoryModal = document.getElementById('victory-modal');
        this.finalTimeEl = document.getElementById('final-time');
        this.finalMovesEl = document.getElementById('final-moves');
        this.nicknameInput = document.getElementById('nickname');
        this.leaderboardBody = document.getElementById('leaderboard-body');
        this.noScoresEl = document.getElementById('no-scores');
        this.helpBtn = document.getElementById('help-btn');
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 模式选择按钮
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.mode = e.target.dataset.mode;
            });
        });

        // 难度选择按钮
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.size = parseInt(e.target.dataset.size);
                this.startGame();
            });
        });

        // 排行榜按钮
        document.getElementById('leaderboard-btn').addEventListener('click', () => {
            this.showScreen('leaderboard');
            this.renderLeaderboard(3, this.mode);
        });

        // 返回按钮
        document.getElementById('back-btn').addEventListener('click', () => {
            this.timer.reset();
            this.showScreen('menu');
        });

        // 排行榜返回按钮
        document.getElementById('back-to-menu-btn').addEventListener('click', () => {
            this.showScreen('menu');
        });

        // 重新开始按钮
        document.getElementById('restart-btn').addEventListener('click', () => {
            this.restartGame();
        });

        // 援助按钮
        this.helpBtn.addEventListener('click', () => {
            this.showHint();
        });

        // 排行榜筛选按钮
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const size = parseInt(e.target.dataset.size);
                const currentMode = document.querySelector('.mode-filter-btn.active')?.dataset.mode || 'sliding';
                this.renderLeaderboard(size, currentMode);
            });
        });

        // 排行榜模式筛选按钮
        document.querySelectorAll('.mode-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.mode-filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                const mode = e.target.dataset.mode;
                const currentSize = parseInt(document.querySelector('.filter-btn.active')?.dataset.size || 3);
                this.renderLeaderboard(currentSize, mode);
            });
        });

        // 胜利弹窗按钮
        document.getElementById('save-score-btn').addEventListener('click', () => {
            this.saveScore();
        });

        document.getElementById('replay-btn').addEventListener('click', () => {
            this.hideVictoryModal();
            this.restartGame();
        });
    }

    /**
     * 切换界面
     */
    showScreen(screenName) {
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });
        this.screens[screenName].classList.add('active');
    }

    /**
     * 开始游戏
     */
    startGame() {
        this.imageIndex = Math.floor(Math.random() * this.images.length);
        this.imageUrl = this.images[this.imageIndex];

        this.board = new Board(this.size, this.mode);
        this.board.init();
        this.board.shuffle(this.size * 200);

        this.moves = 0;
        this.timer.reset();
        this.isPlaying = true;
        this.selectedTile = null;

        this.renderBoard();
        this.updateStats();
        this.timer.start();
        this.updateTimerDisplay();

        this.showScreen('game');
    }

    /**
     * 重新开始
     */
    restartGame() {
        this.board = new Board(this.size, this.mode);
        this.board.init();
        this.board.shuffle(this.size * 300);

        this.moves = 0;
        this.timer.reset();
        this.isPlaying = true;
        this.selectedTile = null;

        this.renderBoard();
        this.updateStats();
        this.timer.start();
        this.updateTimerDisplay();
    }

    /**
     * 显示随机拼图块的提示
     */
    showHint() {
        if (!this.isPlaying || !this.board) return;

        // 获取所有非空的 tile 元素
        const tileEls = Array.from(this.boardEl.querySelectorAll('.tile:not(.empty)'));
        if (tileEls.length === 0) return;

        // 随机选择一个 tile
        const randomIndex = Math.floor(Math.random() * tileEls.length);
        const selectedTile = tileEls[randomIndex];
        const value = selectedTile.dataset.value;

        // 显示序号
        selectedTile.textContent = value;
        selectedTile.style.color = 'rgba(255, 255, 255, 0.9)';
        selectedTile.style.fontSize = `${Math.max(16, this.board.size * 4)}px`;
        selectedTile.style.fontWeight = 'bold';
        selectedTile.style.textShadow = '1px 1px 2px rgba(0, 0, 0, 0.8)';
        selectedTile.style.backgroundColor = 'rgba(0, 0, 0, 0.3)';

        // 3秒后隐藏
        setTimeout(() => {
            selectedTile.textContent = '';
            selectedTile.style.backgroundColor = '';
        }, 3000);
    }

    /**
     * 渲染棋盘
     */
    renderBoard() {
        this.boardEl.innerHTML = '';
        this.boardEl.style.gridTemplateColumns = `repeat(${this.size}, 1fr)`;
        this.boardEl.style.gridTemplateRows = `repeat(${this.size}, 1fr)`;

        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const value = this.board.getTileAt(row, col);
                const tile = new Tile(value, row, col, this.size, this.imageUrl, this.mode);
                const tileEl = tile.render();

                // 绑定点击事件
                tileEl.addEventListener('click', () => {
                    if (!this.isPlaying) return;

                    if (this.mode === 'swap') {
                        // Swap mode: any non-empty tile can be clicked
                        const value = this.board.getTileAt(row, col);
                        if (value !== 0) {
                            this.handleMove(row, col);
                        }
                    } else {
                        // Sliding mode: only adjacent tiles can be clicked
                        if (this.board.canMove(row, col)) {
                            this.handleMove(row, col);
                        }
                    }
                });

                this.boardEl.appendChild(tileEl);
            }
        }
    }

    /**
     * 处理移动
     */
    handleMove(row, col) {
        if (this.mode === 'swap') {
            // Swap mode: click to select, click again to swap
            const value = this.board.getTileAt(row, col);
            if (value === 0) return; // Cannot select empty tile

            if (!this.selectedTile) {
                // First click - select tile
                this.selectedTile = { row, col };
                this.highlightSelectedTile(row, col);
            } else if (this.selectedTile.row === row && this.selectedTile.col === col) {
                // Clicked same tile - deselect
                this.selectedTile = null;
                this.renderBoard();
            } else {
                // Second click - swap tiles
                this.board.swapTiles(this.selectedTile.row, this.selectedTile.col, row, col);
                this.selectedTile = null;
                this.moves++;
                this.updateStats();
                this.renderBoard();

                // 检查是否完成
                if (this.board.isSolved()) {
                    this.gameWon();
                }
            }
        } else {
            // Sliding mode: original logic
            const success = this.board.moveTile(row, col);
            if (success) {
                this.moves++;
                this.updateStats();
                this.renderBoard();

                // 检查是否完成
                if (this.board.isSolved()) {
                    this.gameWon();
                }
            }
        }
    }

    /**
     * 高亮选中的拼图块
     */
    highlightSelectedTile(row, col) {
        const tiles = this.boardEl.querySelectorAll('.tile');
        const index = row * this.size + col;
        if (tiles[index]) {
            tiles[index].classList.add('selected');
        }
    }

    /**
     * 更新统计信息
     */
    updateStats() {
        this.movesEl.textContent = this.moves;
    }

    /**
     * 更新计时器显示
     */
    updateTimerDisplay() {
        if (this.isPlaying) {
            this.timerEl.textContent = this.timer.getFormattedTime();
            requestAnimationFrame(() => this.updateTimerDisplay());
        }
    }

    /**
     * 游戏胜利
     */
    gameWon() {
        this.isPlaying = false;
        this.timer.pause();

        const time = this.timer.getElapsed();
        this.finalTimeEl.textContent = this.timer.formatTime(time);
        this.finalMovesEl.textContent = this.moves;
        this.nicknameInput.value = '';

        // 显示胜利弹窗
        setTimeout(() => {
            this.victoryModal.classList.add('show');
        }, 300);
    }

    /**
     * 隐藏胜利弹窗
     */
    hideVictoryModal() {
        this.victoryModal.classList.remove('show');
    }

    /**
     * 保存成绩
     */
    saveScore() {
        const nickname = this.nicknameInput.value.trim() || '匿名';
        const time = this.timer.getElapsed();
        const date = new Date().toISOString();

        storage.saveScore(this.size, this.mode, {
            nickname,
            time,
            moves: this.moves,
            date
        });

        this.hideVictoryModal();
        this.showScreen('leaderboard');
        this.renderLeaderboard(this.size, this.mode);
    }

    /**
     * 渲染排行榜
     */
    renderLeaderboard(difficulty, mode = 'sliding') {
        // 更新筛选按钮状态
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.toggle('active', parseInt(btn.dataset.size) === difficulty);
        });

        document.querySelectorAll('.mode-filter-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
        });

        const scores = storage.getLeaderboard(difficulty, mode);
        this.leaderboardBody.innerHTML = '';

        if (scores.length === 0) {
            this.noScoresEl.style.display = 'block';
        } else {
            this.noScoresEl.style.display = 'none';
            scores.forEach((score, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${index + 1}</td>
                    <td>${this.escapeHtml(score.nickname)}</td>
                    <td>${this.timer.formatTime(score.time)}</td>
                    <td>${score.moves}</td>
                `;
                this.leaderboardBody.appendChild(row);
            });
        }
    }

    /**
     * HTML 转义
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 初始化游戏
const game = new Game();
