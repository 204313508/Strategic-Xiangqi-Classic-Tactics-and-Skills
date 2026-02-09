/**
 * 棋子系统
 * Pieces system
 */

// 棋子类型
const PieceType = {
    KING: 'king',       // 帅/将
    ADVISOR: 'advisor', // 士
    ELEPHANT: 'elephant', // 象/相
    ROOK: 'rook',       // 车
    KNIGHT: 'knight',   // 马
    CANNON: 'cannon',   // 炮
    PAWN: 'pawn'        // 兵/卒
};

// 棋子阵营
const PieceSide = {
    RED: 'red',
    BLACK: 'black'
};

// 棋子显示名称
const PIECE_NAMES = {
    red: {
        king: '帅',
        advisor: '士',
        elephant: '相',
        rook: '车',
        knight: '马',
        cannon: '炮',
        pawn: '兵'
    },
    black: {
        king: '将',
        advisor: '士',
        elephant: '象',
        rook: '车',
        knight: '马',
        cannon: '炮',
        pawn: '卒'
    }
};

// 棋子列表
let pieces = [];

/**
 * 初始化棋子
 */
function initPieces() {
    console.log('初始化棋子...');
    
    pieces = [];
    
    // 初始化红方棋子（上方，row 0-4）
    initRedPieces();
    
    // 初始化黑方棋子（下方，row 5-9）
    initBlackPieces();
    
    // 更新帅的护盾状态（初始状态有2个士，所以帅有护盾）
    updateShieldStatus();
    
    console.log('棋子初始化完成');
}

/**
 * 初始化红方棋子
 */
function initRedPieces() {
    // 第一行（row 9，最下面）
    createPiece(PieceType.ROOK, PieceSide.RED, 9, 0);
    createPiece(PieceType.KNIGHT, PieceSide.RED, 9, 1);
    createPiece(PieceType.ELEPHANT, PieceSide.RED, 9, 2);
    createPiece(PieceType.ADVISOR, PieceSide.RED, 9, 3);
    createPiece(PieceType.KING, PieceSide.RED, 9, 4);
    createPiece(PieceType.ADVISOR, PieceSide.RED, 9, 5);
    createPiece(PieceType.ELEPHANT, PieceSide.RED, 9, 6);
    createPiece(PieceType.KNIGHT, PieceSide.RED, 9, 7);
    createPiece(PieceType.ROOK, PieceSide.RED, 9, 8);
    
    // 炮（row 7）
    createPiece(PieceType.CANNON, PieceSide.RED, 7, 1);
    createPiece(PieceType.CANNON, PieceSide.RED, 7, 7);
    
    // 兵（row 6）
    createPiece(PieceType.PAWN, PieceSide.RED, 6, 0);
    createPiece(PieceType.PAWN, PieceSide.RED, 6, 2);
    createPiece(PieceType.PAWN, PieceSide.RED, 6, 4);
    createPiece(PieceType.PAWN, PieceSide.RED, 6, 6);
    createPiece(PieceType.PAWN, PieceSide.RED, 6, 8);
}

/**
 * 初始化黑方棋子
 */
function initBlackPieces() {
    // 第一行（row 0，最上面）
    createPiece(PieceType.ROOK, PieceSide.BLACK, 0, 0);
    createPiece(PieceType.KNIGHT, PieceSide.BLACK, 0, 1);
    createPiece(PieceType.ELEPHANT, PieceSide.BLACK, 0, 2);
    createPiece(PieceType.ADVISOR, PieceSide.BLACK, 0, 3);
    createPiece(PieceType.KING, PieceSide.BLACK, 0, 4);
    createPiece(PieceType.ADVISOR, PieceSide.BLACK, 0, 5);
    createPiece(PieceType.ELEPHANT, PieceSide.BLACK, 0, 6);
    createPiece(PieceType.KNIGHT, PieceSide.BLACK, 0, 7);
    createPiece(PieceType.ROOK, PieceSide.BLACK, 0, 8);
    
    // 炮（row 2）
    createPiece(PieceType.CANNON, PieceSide.BLACK, 2, 1);
    createPiece(PieceType.CANNON, PieceSide.BLACK, 2, 7);
    
    // 卒（row 3）
    createPiece(PieceType.PAWN, PieceSide.BLACK, 3, 0);
    createPiece(PieceType.PAWN, PieceSide.BLACK, 3, 2);
    createPiece(PieceType.PAWN, PieceSide.BLACK, 3, 4);
    createPiece(PieceType.PAWN, PieceSide.BLACK, 3, 6);
    createPiece(PieceType.PAWN, PieceSide.BLACK, 3, 8);
}

/**
 * 创建棋子
 */
function createPiece(type, side, row, col) {
    const piece = {
        id: `${side}_${type}_${row}_${col}`,
        type: type,
        side: side,
        row: row,
        col: col,
        name: PIECE_NAMES[side][type],
        hasShield: false,  // 护盾状态
        defense: 0,        // 防御力（0表示一击即死，1表示需要两击）
        canMove: true,     // 是否可以移动（用于技能控制）
        isImmune: false    // 是否免疫被吃（用于技能）
    };
    
    pieces.push(piece);
    board[row][col] = piece;
    
    return piece;
}

/**
 * 重置棋子
 */
function resetPieces() {
    // 清空棋盘上的棋子
    for (let row = 0; row < BOARD_CONFIG.rows; row++) {
        for (let col = 0; col < BOARD_CONFIG.cols; col++) {
            board[row][col] = null;
        }
    }
    
    // 重新初始化棋子
    pieces = [];
    initRedPieces();
    initBlackPieces();
}

/**
 * 渲染棋子
 */
function renderPieces(boardElement) {
    pieces.forEach(piece => {
        if (!piece.isCaptured) {
            renderPiece(boardElement, piece);
        }
    });
}

/**
 * 渲染单个棋子
 */
function renderPiece(boardElement, piece) {
    const pieceElement = document.createElement('div');
    pieceElement.className = `piece piece-${piece.side}`;
    pieceElement.dataset.pieceId = piece.id;
    pieceElement.dataset.row = piece.row;
    pieceElement.dataset.col = piece.col;

    // 设置位置
    const position = getCellPosition(piece.row, piece.col);
    pieceElement.style.position = 'absolute';
    pieceElement.style.left = (position.x - BOARD_CONFIG.cellSize / 2) + 'px';
    pieceElement.style.top = (position.y - BOARD_CONFIG.cellSize / 2) + 'px';
    pieceElement.style.width = (BOARD_CONFIG.cellSize - 8) + 'px';
    pieceElement.style.height = (BOARD_CONFIG.cellSize - 8) + 'px';

    // 如果棋盘翻转，棋子需要反向旋转以保持文字正确方向
    if (boardFlipped) {
        pieceElement.style.transform = 'rotate(180deg)';
    }

    // 添加棋子内容
    pieceElement.innerHTML = `<span class="piece-name">${piece.name}</span>`;
    
    // 如果有护盾，添加护盾效果
    if (piece.hasShield) {
        pieceElement.classList.add('piece-shield');
        // 添加护盾图标
        pieceElement.innerHTML += `<span class="shield-icon">🛡️</span>`;
    }
    
    // 如果有防御加成，添加防御标记
    if (piece.defense > 0) {
        pieceElement.classList.add('piece-defense');
        pieceElement.innerHTML += `<span class="defense-mark">🛡️</span>`;
    }
    
    // 如果被选中，添加选中样式
    if (selectedPiece && selectedPiece.id === piece.id) {
        pieceElement.classList.add('piece-selected');
    }
    
    // 添加点击事件
    pieceElement.addEventListener('click', (e) => {
        e.stopPropagation();
        handlePieceClick(piece);
    });
    
    boardElement.appendChild(pieceElement);
}

/**
 * 获取指定位置的棋子
 */
function getPieceAt(row, col) {
    if (row < 0 || row >= BOARD_CONFIG.rows || col < 0 || col >= BOARD_CONFIG.cols) {
        return null;
    }
    return board[row][col];
}

/**
 * 移动棋子
 */
function movePiece(piece, newRow, newCol) {
    // 保存旧位置
    const oldRow = piece.row;
    const oldCol = piece.col;
    
    // 检查是否有敌方棋子
    const capturedPiece = getPieceAt(newRow, newCol);
    if (capturedPiece) {
        capturePiece(capturedPiece);
    }
    
    // 更新棋盘
    board[oldRow][oldCol] = null;
    board[newRow][newCol] = piece;
    
    // 更新棋子位置
    piece.row = newRow;
    piece.col = newCol;
    
    return capturedPiece;
}

/**
 * 吃掉棋子
 */
function capturePiece(piece) {
    console.log(`吃掉棋子: ${piece.name} (${piece.side})`);
    
    piece.isCaptured = true;
    
    // 从棋盘中移除
    board[piece.row][piece.col] = null;
    
    // 播放吃子特效
    playCaptureEffect(piece);
    
    // 检查是否吃掉将帅
    if (piece.type === 'king') {
        endGame(piece.side === 'red' ? 'black' : 'red');
    }
}

/**
 * 检查士的数量，更新将帅护盾
 * 只有两个士都被吃掉（士数量为0）时，帅才会失去护盾
 */
function updateShieldStatus() {
    const redAdvisors = pieces.filter(p => p.side === 'red' && p.type === 'advisor' && !p.isCaptured);
    const blackAdvisors = pieces.filter(p => p.side === 'black' && p.type === 'advisor' && !p.isCaptured);

    // 红方护盾状态：只要还有至少一个士，就有护盾
    const redKing = pieces.find(p => p.side === 'red' && p.type === 'king');
    if (redKing) {
        redKing.hasShield = redAdvisors.length > 0;
    }

    // 黑方护盾状态：只要还有至少一个士，就有护盾
    const blackKing = pieces.find(p => p.side === 'black' && p.type === 'king');
    if (blackKing) {
        blackKing.hasShield = blackAdvisors.length > 0;
    }
}