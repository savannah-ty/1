/**
 * 游戏配置模块
 * 包含游戏的基本配置参数
 */
const GAME_CONFIG = {
    // 游戏网格大小
    gridSize: { rows: 8, cols: 8 },
    //  tile 大小
    tileSize: 60,
    // 游戏画布边距
    padding: 10,
    // 表情包类型
    emojiTypes: ['😊', '😂', '😍', '🤔', '😎', '😢', '😡', '🤣'],
    // 基础得分
    baseScore: 10,
    // 每关的时间限制
    timePerLevel: 60,
    // 每关需要的分数
    scorePerLevel: 1000
};

/**
 * 游戏状态模块
 * 管理游戏的当前状态
 */
const gameState = {
    // 游戏网格
    grid: [],
    // 当前得分
    score: 0,
    // 当前关卡
    level: 1,
    // 剩余时间
    timeLeft: GAME_CONFIG.timePerLevel,
    // 是否正在游戏中
    isPlaying: false,
    // 是否暂停
    isPaused: false,
    // 选中的 tiles
    selectedTiles: [],
    // 动画速度
    animationSpeed: 200,
    // 定时器
    timer: null
};

/**
 * DOM元素引用
 * 存储DOM元素引用
 */
let elements = {};

/**
 * Canvas上下文
 * 用于绘制游戏界面
 */
let ctx;

// 初始化DOM元素
function initElements() {
    elements = {
        canvas: document.getElementById('gameCanvas'),
        score: document.getElementById('score'),
        level: document.getElementById('level'),
        time: document.getElementById('time'),
        startButton: document.getElementById('startButton'),
        pauseButton: document.getElementById('pauseButton'),
        restartButton: document.getElementById('restartButton'),
        startScreen: document.getElementById('startScreen'),
        rulesScreen: document.getElementById('rulesScreen'),
        gameOverScreen: document.getElementById('gameOverScreen'),
        pauseScreen: document.getElementById('pauseScreen'),
        startGameButton: document.getElementById('startGameButton'),
        rulesButton: document.getElementById('rulesButton'),
        backToStartButton: document.getElementById('backToStartButton'),
        playAgainButton: document.getElementById('playAgainButton'),
        backToMenuButton: document.getElementById('backToMenuButton'),
        resumeButton: document.getElementById('resumeButton'),
        quitButton: document.getElementById('quitButton'),
        finalScore: document.getElementById('finalScore'),
        finalLevel: document.getElementById('finalLevel')
    };
    
    // Canvas上下文
    if (elements.canvas) {
        ctx = elements.canvas.getContext('2d');
    }
}

/**
 * 初始化游戏
 * 1. 初始化DOM元素
 * 2. 设置事件监听器
 * 3. 调整画布大小
 * 4. 生成游戏网格
 * 5. 绘制游戏网格
 */
function initGame() {
    initElements();
    setupEventListeners();
    resizeCanvas();
    generateGrid();
    drawGrid();
}

/**
 * 设置事件监听器
 * 为游戏的各个元素添加事件监听器
 */
function setupEventListeners() {
    // 游戏控制按钮
    elements.startButton.addEventListener('click', startGame);
    elements.pauseButton.addEventListener('click', pauseGame);
    elements.restartButton.addEventListener('click', restartGame);
    
    // 开始界面按钮
    elements.startGameButton.addEventListener('click', startGame);
    elements.rulesButton.addEventListener('click', showRules);
    elements.backToStartButton.addEventListener('click', showStartScreen);
    
    // 游戏结束界面按钮
    elements.playAgainButton.addEventListener('click', restartGame);
    elements.backToMenuButton.addEventListener('click', showStartScreen);
    
    // 暂停界面按钮
    elements.resumeButton.addEventListener('click', resumeGame);
    elements.quitButton.addEventListener('click', showStartScreen);
    
    // 画布点击/触摸事件
    elements.canvas.addEventListener('click', handleCanvasClick);
    elements.canvas.addEventListener('touchstart', handleCanvasTouch);
    
    // 窗口大小变化
    window.addEventListener('resize', resizeCanvas);
}

/**
 * 调整画布大小
 * 根据容器大小调整画布尺寸
 */
function resizeCanvas() {
    try {
        const container = document.getElementById('game-container');
        if (!container || !elements.canvas) return;
        
        const rect = container.getBoundingClientRect();
        
        elements.canvas.width = rect.width;
        elements.canvas.height = rect.height;
        
        if (gameState.isPlaying) {
            drawGrid();
        }
    } catch (error) {
        console.error('Error in resizeCanvas:', error);
    }
}

/**
 * 生成游戏网格
 * 生成一个随机的游戏网格，确保没有初始匹配
 */
function generateGrid() {
    try {
        const { rows, cols } = GAME_CONFIG.gridSize;
        gameState.grid = [];
        
        for (let row = 0; row < rows; row++) {
            gameState.grid[row] = [];
            for (let col = 0; col < cols; col++) {
                let emoji;
                let attempts = 0;
                const maxAttempts = 100;
                
                do {
                    emoji = GAME_CONFIG.emojiTypes[Math.floor(Math.random() * GAME_CONFIG.emojiTypes.length)];
                    attempts++;
                    
                    // 防止无限循环
                    if (attempts >= maxAttempts) {
                        break;
                    }
                } while (hasMatchingNeighbors(row, col, emoji));
                
                gameState.grid[row][col] = {
                    emoji,
                    row,
                    col,
                    isSelected: false
                };
            }
        }
    } catch (error) {
        console.error('Error in generateGrid:', error);
    }
}

/**
 * 检查是否有匹配的邻居
 * 检查给定位置周围是否有相同的emoji
 * @param {number} row - 行坐标
 * @param {number} col - 列坐标
 * @param {string} emoji - 要检查的emoji
 * @returns {boolean} - 是否有匹配的邻居
 */
function hasMatchingNeighbors(row, col, emoji) {
    const directions = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],          [0, 1],
        [1, -1],  [1, 0], [1, 1]
    ];
    
    for (const [dx, dy] of directions) {
        const newRow = row + dx;
        const newCol = col + dy;
        
        if (newRow >= 0 && newRow < GAME_CONFIG.gridSize.rows &&
            newCol >= 0 && newCol < GAME_CONFIG.gridSize.cols) {
            const neighbor = gameState.grid[newRow]?.[newCol];
            if (neighbor && neighbor.emoji === emoji) {
                return true;
            }
        }
    }
    
    return false;
}

/**
 * 绘制游戏网格
 * 绘制游戏的网格和表情包
 */
function drawGrid() {
    try {
        if (!ctx || !elements.canvas) return;
        
        // 只在需要时清除画布
        ctx.clearRect(0, 0, elements.canvas.width, elements.canvas.height);
        
        const { rows, cols } = GAME_CONFIG.gridSize;
        const tileSize = Math.min(
            (elements.canvas.width - GAME_CONFIG.padding * 2) / cols,
            (elements.canvas.height - GAME_CONFIG.padding * 2) / rows
        );
        
        const startX = (elements.canvas.width - tileSize * cols) / 2;
        const startY = (elements.canvas.height - tileSize * rows) / 2;
        
        // 缓存常用值
        const tileHalfSize = tileSize / 2;
        const tileInnerSize = tileSize - 4;
        
        // 减少重复计算
        ctx.font = `${tileSize * 0.7}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const tile = gameState.grid[row][col];
                const x = startX + col * tileSize;
                const y = startY + row * tileSize;
                
                // 绘制 tile 背景
                ctx.fillStyle = tile.isSelected ? '#ffd93d' : '#f0f0f0';
                ctx.fillRect(x + 2, y + 2, tileInnerSize, tileInnerSize);
                
                // 绘制 emoji
                ctx.fillStyle = '#333';
                ctx.fillText(tile.emoji, x + tileHalfSize, y + tileHalfSize);
            }
        }
    } catch (error) {
        console.error('Error in drawGrid:', error);
    }
}

/**
 * 处理画布点击
 * 处理鼠标点击画布的事件
 * @param {MouseEvent} e - 鼠标事件对象
 */
function handleCanvasClick(e) {
    if (!gameState.isPlaying || gameState.isPaused) return;
    
    const rect = elements.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    selectTile(x, y);
}

/**
 * 处理画布触摸
 * 处理触摸设备点击画布的事件
 * @param {TouchEvent} e - 触摸事件对象
 */
function handleCanvasTouch(e) {
    if (!gameState.isPlaying || gameState.isPaused) return;
    
    e.preventDefault();
    const rect = elements.canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    
    selectTile(x, y);
}

/**
 * 选择 tile
 * 处理选择表情包的逻辑
 * @param {number} x - 点击的x坐标
 * @param {number} y - 点击的y坐标
 */
function selectTile(x, y) {
    try {
        const { rows, cols } = GAME_CONFIG.gridSize;
        const tileSize = Math.min(
            (elements.canvas.width - GAME_CONFIG.padding * 2) / cols,
            (elements.canvas.height - GAME_CONFIG.padding * 2) / rows
        );
        
        const startX = Math.max(0, (elements.canvas.width - tileSize * cols) / 2);
        const startY = Math.max(0, (elements.canvas.height - tileSize * rows) / 2);
        
        const col = Math.floor((x - startX) / tileSize);
        const row = Math.floor((y - startY) / tileSize);
        
        if (row >= 0 && row < rows && col >= 0 && col < cols) {
            const tile = gameState.grid[row][col];
            
            if (gameState.selectedTiles.length === 0) {
                // 选择第一个 tile
                tile.isSelected = true;
                gameState.selectedTiles.push(tile);
            } else {
                // 检查是否相邻
                const firstTile = gameState.selectedTiles[0];
                const isAdjacent = Math.abs(row - firstTile.row) + Math.abs(col - firstTile.col) === 1;
                
                if (isAdjacent) {
                    // 交换两个相邻的 tile
                    swapTiles(firstTile, tile);
                } else {
                    // 取消之前的选择，选择新的 tile
                    gameState.selectedTiles.forEach(t => t.isSelected = false);
                    gameState.selectedTiles = [];
                    tile.isSelected = true;
                    gameState.selectedTiles.push(tile);
                }
            }
            
            drawGrid();
        }
    } catch (error) {
        console.error('Error in selectTile:', error);
    }
}

/**
 * 交换两个 tiles
 * 交换两个相邻的表情包
 * @param {Object} tile1 - 第一个 tile
 * @param {Object} tile2 - 第二个 tile
 */
function swapTiles(tile1, tile2) {
    // 交换 emoji
    const tempEmoji = tile1.emoji;
    tile1.emoji = tile2.emoji;
    tile2.emoji = tempEmoji;
    
    // 取消选中状态
    tile1.isSelected = false;
    tile2.isSelected = false;
    gameState.selectedTiles = [];
    
    // 绘制交换后的网格
    drawGrid();
    
    // 检查是否有匹配
    setTimeout(() => {
        const matches = checkForMatches();
        if (matches.length > 0) {
            gameState.selectedTiles = matches;
            setTimeout(removeMatchingTiles, gameState.animationSpeed);
        } else {
            // 如果没有匹配，交换回来
            setTimeout(() => {
                const tempEmoji = tile1.emoji;
                tile1.emoji = tile2.emoji;
                tile2.emoji = tempEmoji;
                drawGrid();
            }, gameState.animationSpeed);
        }
    }, gameState.animationSpeed);
}

/**
 * 移除匹配的 tiles
 * 移除匹配的表情包并计算得分
 */
function removeMatchingTiles() {
    if (gameState.selectedTiles.length < 3) return;
    
    // 计算得分
    const score = GAME_CONFIG.baseScore * gameState.selectedTiles.length;
    gameState.score += score;
    elements.score.textContent = gameState.score;
    
    // 移除选中的 tiles
    gameState.selectedTiles.forEach(tile => {
        gameState.grid[tile.row][tile.col] = null;
    });
    
    // 下落动画
    dropTiles();
    
    // 清空选中状态
    gameState.selectedTiles = [];
    
    // 检查是否通关
    checkLevelComplete();
}

/**
 * tiles 下落
 * 处理表情包下落和填充新的表情包
 */
function dropTiles() {
    const { rows, cols } = GAME_CONFIG.gridSize;
    
    // 从下往上处理每一列
    for (let col = 0; col < cols; col++) {
        let emptyRow = rows - 1;
        
        // 从下往上移动非空 tiles
        for (let row = rows - 1; row >= 0; row--) {
            if (gameState.grid[row][col]) {
                gameState.grid[emptyRow][col] = gameState.grid[row][col];
                gameState.grid[emptyRow][col].row = emptyRow;
                if (emptyRow !== row) {
                    gameState.grid[row][col] = null;
                }
                emptyRow--;
            }
        }
        
        // 填充新的 tiles
        for (let row = emptyRow; row >= 0; row--) {
            gameState.grid[row][col] = {
                emoji: GAME_CONFIG.emojiTypes[Math.floor(Math.random() * GAME_CONFIG.emojiTypes.length)],
                row,
                col,
                isSelected: false
            };
        }
    }
    
    drawGrid();
    
    // 检查是否有新的匹配
    setTimeout(checkForMatches, gameState.animationSpeed);
}

// 检查是否有新的匹配
function checkForMatches() {
    try {
        const { rows, cols } = GAME_CONFIG.gridSize;
        const matchedTiles = new Set();
        
        // 检查行匹配
        for (let row = 0; row < rows; row++) {
            let currentEmoji = gameState.grid[row][0].emoji;
            let matchLength = 1;
            let matchStart = 0;
            
            for (let col = 1; col < cols; col++) {
                if (gameState.grid[row][col].emoji === currentEmoji) {
                    matchLength++;
                } else {
                    if (matchLength >= 3) {
                        for (let i = matchStart; i < col; i++) {
                            const key = `${row}-${i}`;
                            matchedTiles.add(key);
                        }
                    }
                    currentEmoji = gameState.grid[row][col].emoji;
                    matchLength = 1;
                    matchStart = col;
                }
            }
            
            if (matchLength >= 3) {
                for (let i = matchStart; i < cols; i++) {
                    const key = `${row}-${i}`;
                    matchedTiles.add(key);
                }
            }
        }
        
        // 检查列匹配
        for (let col = 0; col < cols; col++) {
            let currentEmoji = gameState.grid[0][col].emoji;
            let matchLength = 1;
            let matchStart = 0;
            
            for (let row = 1; row < rows; row++) {
                if (gameState.grid[row][col].emoji === currentEmoji) {
                    matchLength++;
                } else {
                    if (matchLength >= 3) {
                        for (let i = matchStart; i < row; i++) {
                            const key = `${i}-${col}`;
                            matchedTiles.add(key);
                        }
                    }
                    currentEmoji = gameState.grid[row][col].emoji;
                    matchLength = 1;
                    matchStart = row;
                }
            }
            
            if (matchLength >= 3) {
                for (let i = matchStart; i < rows; i++) {
                    const key = `${i}-${col}`;
                    matchedTiles.add(key);
                }
            }
        }
        
        // 转换为数组
        const matches = [];
        matchedTiles.forEach(key => {
            const [row, col] = key.split('-').map(Number);
            matches.push(gameState.grid[row][col]);
        });
        
        // 处理匹配
        if (matches.length > 0) {
            gameState.selectedTiles = matches;
            setTimeout(removeMatchingTiles, gameState.animationSpeed);
        }
        
        return matches;
    } catch (error) {
        console.error('Error in checkForMatches:', error);
        return [];
    }
}

// 检查关卡是否完成
function checkLevelComplete() {
    const targetScore = gameState.level * GAME_CONFIG.scorePerLevel;
    if (gameState.score >= targetScore) {
        gameState.level++;
        elements.level.textContent = gameState.level;
        gameState.timeLeft = GAME_CONFIG.timePerLevel;
        elements.time.textContent = gameState.timeLeft;
        
        // 增加难度
        if (gameState.level % 3 === 0 && GAME_CONFIG.emojiTypes.length < 12) {
            GAME_CONFIG.emojiTypes.push(getRandomEmoji());
        }
        
        generateGrid();
        drawGrid();
    }
}

// 获取随机 emoji
function getRandomEmoji() {
    const extraEmojis = ['🤗', '🤩', '😴', '🤯', '🤠', '😷', '🤸', '🎮'];
    return extraEmojis[Math.floor(Math.random() * extraEmojis.length)];
}

// 开始游戏
function startGame() {
    // 重置游戏状态
    gameState.score = 0;
    gameState.level = 1;
    gameState.timeLeft = GAME_CONFIG.timePerLevel;
    gameState.isPlaying = true;
    gameState.isPaused = false;
    gameState.selectedTiles = [];
    
    // 重置UI
    elements.score.textContent = gameState.score;
    elements.level.textContent = gameState.level;
    elements.time.textContent = gameState.timeLeft;
    elements.startButton.disabled = true;
    elements.pauseButton.disabled = false;
    elements.restartButton.disabled = false;
    
    // 隐藏开始界面
    elements.startScreen.style.display = 'none';
    
    // 生成新网格
    generateGrid();
    drawGrid();
    
    // 开始计时
    startTimer();
}

// 暂停游戏
function pauseGame() {
    gameState.isPaused = true;
    elements.pauseScreen.style.display = 'flex';
}

// 恢复游戏
function resumeGame() {
    gameState.isPaused = false;
    elements.pauseScreen.style.display = 'none';
}

// 重新开始游戏
function restartGame() {
    elements.gameOverScreen.style.display = 'none';
    elements.pauseScreen.style.display = 'none';
    startGame();
}

// 显示开始界面
function showStartScreen() {
    gameState.isPlaying = false;
    gameState.isPaused = false;
    
    elements.startScreen.style.display = 'flex';
    elements.rulesScreen.style.display = 'none';
    elements.gameOverScreen.style.display = 'none';
    elements.pauseScreen.style.display = 'none';
    
    elements.startButton.disabled = false;
    elements.pauseButton.disabled = true;
    elements.restartButton.disabled = true;
}

// 显示规则界面
function showRules() {
    elements.startScreen.style.display = 'none';
    elements.rulesScreen.style.display = 'flex';
}

// 游戏结束
function gameOver() {
    gameState.isPlaying = false;
    
    // 清除定时器
    if (gameState.timer) {
        clearInterval(gameState.timer);
        gameState.timer = null;
    }
    
    elements.gameOverScreen.style.display = 'flex';
    elements.finalScore.textContent = `最终分数: ${gameState.score}`;
    elements.finalLevel.textContent = `最高关卡: ${gameState.level}`;
    
    elements.startButton.disabled = false;
    elements.pauseButton.disabled = true;
    elements.restartButton.disabled = true;
}

// 开始计时
function startTimer() {
    // 清除之前的定时器
    if (gameState.timer) {
        clearInterval(gameState.timer);
    }
    
    gameState.timer = setInterval(() => {
        if (!gameState.isPlaying || gameState.isPaused) return;
        
        gameState.timeLeft--;
        elements.time.textContent = gameState.timeLeft;
        
        if (gameState.timeLeft <= 0) {
            clearInterval(gameState.timer);
            gameState.timer = null;
            gameOver();
        }
    }, 1000);
}

// 初始化游戏
window.addEventListener('load', initGame);