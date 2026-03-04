# 滑动拼图游戏

## 项目

Web 滑动拼图，纯前端 HTML/CSS/JS → GitHub Pages

## 约束

- 无框架，原生 JS
- localStorage 存储
- 响应式：PC + 移动端

## 功能

- 难度：3×3 ~ 8×8（6种）
- 图片：data/png/ 加载
- 计时 + 步数
- 排行榜：每难度 Top 10

## 接口

```
Board: constructor(size), init(), shuffle(), moveTile(r,c), isSolved()
Timer: start(), pause(), reset(), getElapsed()
Storage: saveScore(d, {nickname,time,moves,date}), getLeaderboard(d), clearAll()
```

## 任务

@docs/TASKS.md
