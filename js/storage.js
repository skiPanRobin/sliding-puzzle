/**
 * 存储类 - 负责排行榜数据管理
 */
class Storage {
    constructor() {
        this.STORAGE_KEY = 'sliding_puzzle_scores';
    }

    /**
     * 初始化 localStorage
     */
    init() {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify({}));
        }
    }

    /**
     * 获取所有数据
     */
    getData() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : {};
    }

    /**
     * 保存成绩
     * @param {number} difficulty - 难度（3-8）
     * @param {string} mode - 游戏模式（'sliding' 或 'swap'）
     * @param {object} score - 成绩对象 {nickname, time, moves, date}
     */
    saveScore(difficulty, mode, score) {
        const data = this.getData();
        const key = `size_${difficulty}_${mode}`;

        if (!data[key]) {
            data[key] = [];
        }

        data[key].push({
            nickname: score.nickname || '匿名',
            time: score.time,
            moves: score.moves,
            date: score.date || new Date().toISOString()
        });

        // 按时间升序排序
        data[key].sort((a, b) => a.time - b.time);

        // 只保留前10名
        if (data[key].length > 10) {
            data[key] = data[key].slice(0, 10);
        }

        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    }

    /**
     * 获取指定难度和模式的排行榜
     * @param {number} difficulty - 难度（3-8）
     * @param {string} mode - 游戏模式（'sliding' 或 'swap'）
     */
    getLeaderboard(difficulty, mode = 'sliding') {
        const data = this.getData();
        const key = `size_${difficulty}_${mode}`;
        return data[key] || [];
    }

    /**
     * 获取所有排行榜
     */
    getAllLeaderboards() {
        const data = this.getData();
        const result = {};
        for (let i = 3; i <= 8; i++) {
            result[i] = {
                sliding: data[`size_${i}_sliding`] || [],
                swap: data[`size_${i}_swap`] || []
            };
        }
        return result;
    }

    /**
     * 清除所有数据
     */
    clearAll() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify({}));
    }

    /**
     * 检查成绩是否在排行榜内
     * @param {number} difficulty - 难度
     * @param {string} mode - 游戏模式
     * @param {number} time - 时间
     */
    isHighScore(difficulty, mode, time) {
        const leaderboard = this.getLeaderboard(difficulty, mode);
        if (leaderboard.length < 10) return true;
        return time < leaderboard[leaderboard.length - 1].time;
    }
}

// 创建全局存储实例
const storage = new Storage();
storage.init();
