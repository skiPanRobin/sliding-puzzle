/**
 * 计时器类 - 负责游戏计时
 */
class Timer {
    constructor() {
        this.startTime = null;
        this.elapsedTime = 0;
        this.isRunning = false;
        this.intervalId = null;
    }

    /**
     * 开始计时
     */
    start() {
        if (this.isRunning) return;

        this.startTime = Date.now() - this.elapsedTime;
        this.isRunning = true;
    }

    /**
     * 暂停计时
     */
    pause() {
        if (!this.isRunning) return;

        this.elapsedTime = Date.now() - this.startTime;
        this.isRunning = false;
    }

    /**
     * 重置计时器
     */
    reset() {
        this.pause();
        this.startTime = null;
        this.elapsedTime = 0;
    }

    /**
     * 获取已用时间（毫秒）
     */
    getElapsed() {
        if (this.isRunning) {
            return Date.now() - this.startTime;
        }
        return this.elapsedTime;
    }

    /**
     * 格式化时间显示 (MM:SS)
     */
    formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * 获取格式化后的时间字符串
     */
    getFormattedTime() {
        return this.formatTime(this.getElapsed());
    }
}
