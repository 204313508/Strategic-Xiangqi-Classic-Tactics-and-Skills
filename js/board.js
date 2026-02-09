/**
 * 棋盘系统
 * Board system
 */

// 棋盘配置
const BOARD_CONFIG = {
    rows: 10,
    cols: 9,
    cellSize: 60,  // 每个格子的像素大小
    padding: 30   // 棋盘边距
};

// 棋盘数据结构（10行9列）
let board = [];

/**
 * 初始化棋盘
 */
function initBoard() {
    console.log('初始化棋盘...');
    
    // 创建空棋盘
    board = [];
    for (let row = 0; row < BOARD_CONFIG.rows; row++) {
        board[row] = [];
        for (let col = 0; col < BOARD_CONFIG.cols; col++) {
            board[row][col] = null;
        }
    }
    
    console.log('棋盘初始化完成');
}

/**
 * 重置棋盘
 */
function resetBoard() {
    initBoard();
}

/**
 * 渲染棋盘
 */
function renderBoard() {
    const boardElement = document.getElementById('chess-board');
    if (!boardElement) {
        console.error('找不到棋盘元素');
        return;
    }

    // 保存当前的虚影（如果存在）
    let savedGhost = null;
    let savedGhostData = null;
    const ghostElement = boardElement.querySelector('.move-ghost');
    if (ghostElement) {
        savedGhostData = {
            html: ghostElement.innerHTML,
            left: ghostElement.style.left,
            top: ghostElement.style.top,
            width: ghostElement.style.width,
            height: ghostElement.style.height,
            border: ghostElement.style.border,
            color: ghostElement.style.color,
            opacity: ghostElement.style.opacity
        };
    }

    // 清空棋盘
    boardElement.innerHTML = '';

    // 设置棋盘大小
    const boardWidth = BOARD_CONFIG.cols * BOARD_CONFIG.cellSize;
    const boardHeight = BOARD_CONFIG.rows * BOARD_CONFIG.cellSize;
    boardElement.style.width = boardWidth + 'px';
    boardElement.style.height = boardHeight + 'px';

    // 设置棋盘翻转
    if (boardFlipped) {
        boardElement.style.transform = 'rotate(180deg)';
    } else {
        boardElement.style.transform = 'none';
    }

    // 绘制棋盘网格
    drawBoardGrid(boardElement);

    // 绘制楚河汉界
    drawRiver(boardElement);

    // 绘制九宫格
    drawPalace(boardElement);

    // 渲染棋子
    renderPieces(boardElement);

    // 恢复虚影（如果存在）
    if (savedGhostData && currentMoveGhost) {
        const restoredGhost = document.createElement('div');
        restoredGhost.className = 'move-ghost';
        restoredGhost.innerHTML = savedGhostData.html;
        restoredGhost.style.position = 'absolute';
        restoredGhost.style.left = savedGhostData.left;
        restoredGhost.style.top = savedGhostData.top;
        restoredGhost.style.width = savedGhostData.width;
        restoredGhost.style.height = savedGhostData.height;
        restoredGhost.style.borderRadius = '50%';
        restoredGhost.style.background = 'radial-gradient(circle at 30% 30%, #FFF8DC, #DEB887)';
        restoredGhost.style.border = savedGhostData.border;
        restoredGhost.style.color = savedGhostData.color;
        restoredGhost.style.display = 'flex';
        restoredGhost.style.alignItems = 'center';
        restoredGhost.style.justifyContent = 'center';
        restoredGhost.style.fontWeight = 'bold';
        restoredGhost.style.fontSize = '24px';
        restoredGhost.style.fontFamily = "'KaiTi', '楷体', serif";
        restoredGhost.style.opacity = savedGhostData.opacity;
        boardElement.appendChild(restoredGhost);
        currentMoveGhost = restoredGhost;
    }
}

/**
 * 绘制棋盘网格
 */
function drawBoardGrid(boardElement) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.position = 'absolute';
    svg.style.top = '0';
    svg.style.left = '0';
    
    // 绘制横线（10条）
    for (let row = 0; row < BOARD_CONFIG.rows; row++) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', '0');
        line.setAttribute('y1', row * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
        line.setAttribute('x2', (BOARD_CONFIG.cols - 1) * BOARD_CONFIG.cellSize);
        line.setAttribute('y2', row * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
        line.setAttribute('stroke', '#8B4513');
        line.setAttribute('stroke-width', '2');
        svg.appendChild(line);
    }
    
    // 绘制竖线（9条）
    for (let col = 0; col < BOARD_CONFIG.cols; col++) {
        // 上半部分（0-4行）
        const lineTop = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        lineTop.setAttribute('x1', col * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
        lineTop.setAttribute('y1', BOARD_CONFIG.padding);
        lineTop.setAttribute('x2', col * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
        lineTop.setAttribute('y2', 4 * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
        lineTop.setAttribute('stroke', '#8B4513');
        lineTop.setAttribute('stroke-width', '2');
        svg.appendChild(lineTop);
        
        // 下半部分（5-9行）
        const lineBottom = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        lineBottom.setAttribute('x1', col * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
        lineBottom.setAttribute('y1', 5 * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
        lineBottom.setAttribute('x2', col * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
        lineBottom.setAttribute('y2', 9 * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
        lineBottom.setAttribute('stroke', '#8B4513');
        lineBottom.setAttribute('stroke-width', '2');
        svg.appendChild(lineBottom);
    }
    
    // 边框竖线连通楚河汉界
    const leftBorder = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    leftBorder.setAttribute('x1', BOARD_CONFIG.padding);
    leftBorder.setAttribute('y1', 4 * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    leftBorder.setAttribute('x2', BOARD_CONFIG.padding);
    leftBorder.setAttribute('y2', 5 * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    leftBorder.setAttribute('stroke', '#8B4513');
    leftBorder.setAttribute('stroke-width', '2');
    svg.appendChild(leftBorder);
    
    const rightBorder = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    rightBorder.setAttribute('x1', (BOARD_CONFIG.cols - 1) * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    rightBorder.setAttribute('y1', 4 * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    rightBorder.setAttribute('x2', (BOARD_CONFIG.cols - 1) * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    rightBorder.setAttribute('y2', 5 * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    rightBorder.setAttribute('stroke', '#8B4513');
    rightBorder.setAttribute('stroke-width', '2');
    svg.appendChild(rightBorder);
    
    boardElement.appendChild(svg);
}

/**
 * 绘制楚河汉界
 */
function drawRiver(boardElement) {
    const riverElement = document.createElement('div');
    riverElement.className = 'river';
    riverElement.style.position = 'absolute';
    riverElement.style.top = (4 * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding) + 'px';
    riverElement.style.left = '0';
    riverElement.style.width = '100%';
    riverElement.style.height = BOARD_CONFIG.cellSize + 'px';
    riverElement.style.display = 'flex';
    riverElement.style.justifyContent = 'space-around';
    riverElement.style.alignItems = 'center';
    riverElement.style.fontSize = '32px';
    riverElement.style.fontWeight = 'bold';
    riverElement.style.color = '#8B4513';
    riverElement.style.backgroundColor = '#DEB887';
    riverElement.innerHTML = '<span>楚河</span><span>汉界</span>';
    boardElement.appendChild(riverElement);
}

/**
 * 绘制九宫格
 */
function drawPalace(boardElement) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.position = 'absolute';
    svg.style.top = '0';
    svg.style.left = '0';
    
    // 红方九宫格（上方）
    drawPalaceLines(svg, 0, 3, 3, 5);
    
    // 黑方九宫格（下方）
    drawPalaceLines(svg, 7, 3, 9, 5);
    
    boardElement.appendChild(svg);
}

/**
 * 绘制九宫格斜线
 */
function drawPalaceLines(svg, startRow, startCol, endRow, endCol) {
    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', startCol * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    line1.setAttribute('y1', startRow * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    line1.setAttribute('x2', endCol * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    line1.setAttribute('y2', endRow * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    line1.setAttribute('stroke', '#8B4513');
    line1.setAttribute('stroke-width', '2');
    svg.appendChild(line1);
    
    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', endCol * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    line2.setAttribute('y1', startRow * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    line2.setAttribute('x2', startCol * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    line2.setAttribute('y2', endRow * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding);
    line2.setAttribute('stroke', '#8B4513');
    line2.setAttribute('stroke-width', '2');
    svg.appendChild(line2);
}

/**
 * 获取格子坐标
 */
function getCellPosition(row, col) {
    return {
        x: col * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding,
        y: row * BOARD_CONFIG.cellSize + BOARD_CONFIG.padding
    };
}

/**
 * 根据坐标获取格子
 */
function getCellFromPosition(x, y) {
    const col = Math.round((x - BOARD_CONFIG.padding) / BOARD_CONFIG.cellSize);
    const row = Math.round((y - BOARD_CONFIG.padding) / BOARD_CONFIG.cellSize);
    
    if (row >= 0 && row < BOARD_CONFIG.rows && col >= 0 && col < BOARD_CONFIG.cols) {
        return { row, col };
    }
    
    return null;
}