/**
 * 拼图块类 - 负责单个拼图块的渲染和状态管理
 */
class Tile {
    constructor(value, row, col, size, imageUrl, mode = 'sliding') {
        this.value = value;       // 原始值（决定显示图片的哪部分）
        this.row = row;           // 当前行位置
        this.col = col;           // 当前列位置
        this.size = size;
        this.imageUrl = imageUrl;
        this.mode = mode;
        this.element = null;
        // Swap 模式下没有空块
        this.isEmpty = mode === 'sliding' && value === 0;
    }

    /**
     * 生成 DOM 元素
     */
    render() {
        this.element = document.createElement('div');
        this.element.className = 'tile' + (this.isEmpty ? ' empty' : '');
        this.element.dataset.value = this.value;

        // Swap 模式下总是显示背景图片
        if (this.mode === 'swap' || !this.isEmpty) {
            this.updateBackground();
        }

        return this.element;
    }

    /**
     * 更新背景图片位置 - 根据原始 value 值计算
     * 这样图片碎片不会随着移动而改变
     */
    updateBackground() {
        if (this.isEmpty) return;

        // 根据 value 计算原始位置
        // value=1 在 (0,0), value=2 在 (0,1), ...
        const originalRow = Math.floor((this.value - 1) / this.size);
        const originalCol = (this.value - 1) % this.size;

        // 图片被分割成 size x size 块
        // background-position 百分比: 0/(size-1)*100, 1/(size-1)*100, ...
        const bgX = (originalCol / (this.size - 1)) * 100;
        const bgY = (originalRow / (this.size - 1)) * 100;

        this.element.style.backgroundImage = `url(${this.imageUrl})`;
        this.element.style.backgroundSize = `${this.size * 100}%`;
        this.element.style.backgroundPosition = `${bgX}% ${bgY}%`;
    }

    /**
     * 更新位置
     */
    setPosition(row, col) {
        this.row = row;
        this.col = col;
    }

    /**
     * 检查位置是否正确
     */
    isCorrectPosition() {
        if (this.isEmpty) return true;
        // 检查当前 row/col 是否等于原始位置
        const expectedValue = this.row * this.size + this.col + 1;
        const maxValue = this.size * this.size;
        return this.value === expectedValue || (this.value === maxValue && this.row === this.size - 1 && this.col === this.size - 1);
    }
}
