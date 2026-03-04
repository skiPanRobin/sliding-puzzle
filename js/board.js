/**
 * 棋盘类 - 负责拼图数据管理
 */
class Board {
    constructor(size, mode = 'sliding') {
        this.size = size;
        this.mode = mode;
        this.tiles = [];
        this.emptyRow = size - 1;
        this.emptyCol = size - 1;
    }

    /**
     * 初始化有序棋盘
     */
    init() {
        this.tiles = [];
        let value = 1;
        const totalTiles = this.size * this.size;

        if (this.mode === 'swap') {
            // Swap mode: 填充所有格子，没有空块
            for (let row = 0; row < this.size; row++) {
                this.tiles[row] = [];
                for (let col = 0; col < this.size; col++) {
                    this.tiles[row][col] = value++;
                }
            }
        } else {
            // Sliding mode: 最后一个格子为空
            for (let row = 0; row < this.size; row++) {
                this.tiles[row] = [];
                for (let col = 0; col < this.size; col++) {
                    if (row === this.size - 1 && col === this.size - 1) {
                        this.tiles[row][col] = 0; // 空块
                    } else {
                        this.tiles[row][col] = value++;
                    }
                }
            }
            this.emptyRow = this.size - 1;
            this.emptyCol = this.size - 1;
        }
    }

    /**
     * 打乱棋盘 - 使用随机移动算法确保可解
     */
    shuffle(moves = 500) {
        if (this.mode === 'swap') {
            // Swap mode: randomly swap any two non-empty tiles
            for (let i = 0; i < moves; i++) {
                this.swapRandomTiles();
            }
            // 确保打乱后不是已解决状态
            if (this.isSolved()) {
                this.swapTwoTiles();
            }
        } else {
            // Sliding mode: original algorithm
            for (let i = 0; i < moves; i++) {
                const movable = this.getMovableTiles();
                const randomIndex = Math.floor(Math.random() * movable.length);
                const tile = movable[randomIndex];
                this.moveTile(tile.row, tile.col, true);
            }
            // 确保打乱后不是已解决状态
            if (this.isSolved()) {
                this.swapTwoTiles();
            }
        }
    }

    /**
     * 随机交换两个非空块（用于swap模式打乱）
     */
    swapRandomTiles() {
        // Find all non-empty positions
        const nonEmpty = [];
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.tiles[row][col] !== 0) {
                    nonEmpty.push({ row, col });
                }
            }
        }

        if (nonEmpty.length < 2) return;

        // Randomly select two different non-empty positions
        const idx1 = Math.floor(Math.random() * nonEmpty.length);
        let idx2 = Math.floor(Math.random() * nonEmpty.length);
        while (idx2 === idx1) {
            idx2 = Math.floor(Math.random() * nonEmpty.length);
        }

        // Swap them
        const pos1 = nonEmpty[idx1];
        const pos2 = nonEmpty[idx2];
        const temp = this.tiles[pos1.row][pos1.col];
        this.tiles[pos1.row][pos1.col] = this.tiles[pos2.row][pos2.col];
        this.tiles[pos2.row][pos2.col] = temp;
    }

    /**
     * 交换两个任意位置的拼图块（用于swap模式）
     */
    swapTiles(row1, col1, row2, col2) {
        if (row1 < 0 || row1 >= this.size || col1 < 0 || col1 >= this.size) return false;
        if (row2 < 0 || row2 >= this.size || col2 < 0 || col2 >= this.size) return false;
        if (this.tiles[row1][col1] === 0 || this.tiles[row2][col2] === 0) return false;

        const temp = this.tiles[row1][col1];
        this.tiles[row1][col1] = this.tiles[row2][col2];
        this.tiles[row2][col2] = temp;

        return true;
    }

    /**
     * 检查指定位置的块是否可以交换（swap模式下任意非空块都可以）
     */
    canSwap(row, col) {
        if (this.mode !== 'swap') return false;
        return this.tiles[row][col] !== 0;
    }

    /**
     * 交换两个非空块确保棋盘被真正打乱
     */
    swapTwoTiles() {
        // 找到两个相邻的非空块交换
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.tiles[row][col] !== 0) {
                    // 尝试和右边的块交换
                    if (col + 1 < this.size && this.tiles[row][col + 1] !== 0) {
                        const temp = this.tiles[row][col];
                        this.tiles[row][col] = this.tiles[row][col + 1];
                        this.tiles[row][col + 1] = temp;
                        return;
                    }
                    // 尝试和下边的块交换
                    if (row + 1 < this.size && this.tiles[row + 1][col] !== 0) {
                        const temp = this.tiles[row][col];
                        this.tiles[row][col] = this.tiles[row + 1][col];
                        this.tiles[row + 1][col] = temp;
                        return;
                    }
                }
            }
        }
    }

    /**
     * 移动指定位置的拼图块
     * @param {number} row - 行索引
     * @param {number} col - 列索引
     * @param {boolean} silent - 是否静默模式（不打乱时触发事件）
     * @returns {boolean} 是否移动成功
     */
    moveTile(row, col, silent = false) {
        if (!this.canMove(row, col)) {
            return false;
        }

        // 交换空块和目标块
        this.tiles[this.emptyRow][this.emptyCol] = this.tiles[row][col];
        this.tiles[row][col] = 0;

        const movedRow = this.emptyRow;
        const movedCol = this.emptyCol;

        this.emptyRow = row;
        this.emptyCol = col;

        return true;
    }

    /**
     * 检查指定位置的块是否可以移动
     */
    canMove(row, col) {
        // Swap 模式下不使用此方法
        if (this.mode === 'swap') return false;
        // 检查是否在上下左右相邻位置
        const rowDiff = Math.abs(row - this.emptyRow);
        const colDiff = Math.abs(col - this.emptyCol);
        return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
    }

    /**
     * 获取可移动的块
     */
    getMovableTiles() {
        // Swap 模式下不使用此方法
        if (this.mode === 'swap') return [];

        const movable = [];
        const directions = [
            { row: -1, col: 0 },
            { row: 1, col: 0 },
            { row: 0, col: -1 },
            { row: 0, col: 1 }
        ];

        for (const dir of directions) {
            const newRow = this.emptyRow + dir.row;
            const newCol = this.emptyCol + dir.col;
            if (newRow >= 0 && newRow < this.size && newCol >= 0 && newCol < this.size) {
                movable.push({ row: newRow, col: newCol });
            }
        }
        return movable;
    }

    /**
     * 检测是否完成
     */
    isSolved() {
        let expected = 1;
        const totalTiles = this.size * this.size;

        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.mode === 'swap') {
                    // Swap 模式: 每个位置应该是 1 到 size*size
                    if (this.tiles[row][col] !== expected++) return false;
                } else {
                    // Sliding 模式: 最后一个位置为空 (0)
                    if (row === this.size - 1 && col === this.size - 1) {
                        if (this.tiles[row][col] !== 0) return false;
                    } else {
                        if (this.tiles[row][col] !== expected++) return false;
                    }
                }
            }
        }
        return true;
    }

    /**
     * 获取指定位置的值
     */
    getTileAt(row, col) {
        if (row >= 0 && row < this.size && col >= 0 && col < this.size) {
            return this.tiles[row][col];
        }
        return -1;
    }

    /**
     * 获取空块位置
     */
    getEmptyPosition() {
        // Swap 模式下没有空块
        if (this.mode === 'swap') return { row: -1, col: -1 };
        return { row: this.emptyRow, col: this.emptyCol };
    }
}
