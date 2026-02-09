/**
 * 象棋规则系统
 * Chinese Chess rules system
 */

/**
 * 初始化规则系统
 */
function initRules() {
    console.log('初始化规则系统...');
    console.log('规则系统初始化完成');
}

/**
 * 检查移动是否合法
 */
function isValidMove(piece, newRow, newCol) {
    // 检查是否在棋盘范围内
    if (newRow < 0 || newRow >= BOARD_CONFIG.rows || newCol < 0 || newCol >= BOARD_CONFIG.cols) {
        return false;
    }
    
    // 检查是否是原地移动
    if (piece.row === newRow && piece.col === newCol) {
        return false;
    }
    
    // 检查目标位置是否有己方棋子
    const targetPiece = getPieceAt(newRow, newCol);
    if (targetPiece && targetPiece.side === piece.side) {
        return false;
    }
    
    // 根据棋子类型检查移动规则
    let valid = false;
    switch (piece.type) {
        case 'king':
            valid = isValidKingMove(piece, newRow, newCol);
            break;
        case 'advisor':
            valid = isValidAdvisorMove(piece, newRow, newCol);
            break;
        case 'elephant':
            valid = isValidElephantMove(piece, newRow, newCol);
            break;
        case 'rook':
            valid = isValidRookMove(piece, newRow, newCol);
            break;
        case 'knight':
            valid = isValidKnightMove(piece, newRow, newCol);
            break;
        case 'cannon':
            valid = isValidCannonMove(piece, newRow, newCol);
            break;
        case 'pawn':
            valid = isValidPawnMove(piece, newRow, newCol);
            break;
    }
    
    if (!valid) {
        return false;
    }
    
    // 检查移动后是否会导致将帅对脸
    if (wouldCauseKingsFace(piece, newRow, newCol)) {
        return false;
    }
    
    return true;
}

/**
 * 检查帅/将移动是否合法
 */
function isValidKingMove(piece, newRow, newCol) {
    // 只能在九宫格内移动
    const inPalace = isInPalace(newRow, newCol, piece.side);
    if (!inPalace) {
        return false;
    }
    
    // 只能上下左右移动一格
    const rowDiff = Math.abs(newRow - piece.row);
    const colDiff = Math.abs(newCol - piece.col);
    
    return (rowDiff + colDiff === 1);
}

/**
 * 检查士移动是否合法
 */
function isValidAdvisorMove(piece, newRow, newCol) {
    // 只能在九宫格内移动
    const inPalace = isInPalace(newRow, newCol, piece.side);
    if (!inPalace) {
        return false;
    }
    
    // 只能斜着移动一格
    const rowDiff = Math.abs(newRow - piece.row);
    const colDiff = Math.abs(newCol - piece.col);
    
    return (rowDiff === 1 && colDiff === 1);
}

/**
 * 检查象/相移动是否合法
 */
function isValidElephantMove(piece, newRow, newCol) {
    // 不能过河
    const crossedRiver = hasCrossedRiver(newRow, piece.side);
    if (crossedRiver) {
        return false;
    }
    
    // 必须走田字（斜走两格）
    const rowDiff = Math.abs(newRow - piece.row);
    const colDiff = Math.abs(newCol - piece.col);
    
    if (rowDiff !== 2 || colDiff !== 2) {
        return false;
    }
    
    // 检查象眼是否被堵
    const eyeRow = (piece.row + newRow) / 2;
    const eyeCol = (piece.col + newCol) / 2;
    const eyePiece = getPieceAt(eyeRow, eyeCol);
    
    return (eyePiece === null);
}

/**
 * 检查车移动是否合法
 */
function isValidRookMove(piece, newRow, newCol) {
    // 只能横着或竖着走
    if (piece.row !== newRow && piece.col !== newCol) {
        return false;
    }
    
    // 检查路径上是否有障碍
    return isPathClear(piece.row, piece.col, newRow, newCol);
}

/**
 * 检查马移动是否合法
 */
function isValidKnightMove(piece, newRow, newCol) {
    const rowDiff = Math.abs(newRow - piece.row);
    const colDiff = Math.abs(newCol - piece.col);
    
    // 必须走日字
    if (!((rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2))) {
        return false;
    }
    
    // 检查蹩马腿
    let legRow, legCol;
    if (rowDiff === 2) {
        // 竖着走，马腿在竖直方向
        legRow = piece.row + (newRow > piece.row ? 1 : -1);
        legCol = piece.col;
    } else {
        // 横着走，马腿在水平方向
        legRow = piece.row;
        legCol = piece.col + (newCol > piece.col ? 1 : -1);
    }
    
    const legPiece = getPieceAt(legRow, legCol);
    return (legPiece === null);
}

/**
 * 检查炮移动是否合法
 */
function isValidCannonMove(piece, newRow, newCol) {
    // 只能横着或竖着走
    if (piece.row !== newRow && piece.col !== newCol) {
        return false;
    }
    
    const targetPiece = getPieceAt(newRow, newCol);
    
    if (targetPiece === null) {
        // 移动到空位，路径必须无障碍
        return isPathClear(piece.row, piece.col, newRow, newCol);
    } else {
        // 吃子，必须正好隔一个棋子
        return countPiecesBetween(piece.row, piece.col, newRow, newCol) === 1;
    }
}

/**
 * 检查兵/卒移动是否合法
 */
function isValidPawnMove(piece, newRow, newCol) {
    const rowDiff = newRow - piece.row;
    const colDiff = Math.abs(newCol - piece.col);

    if (piece.side === PieceSide.RED) {
        // 红方兵，在下方（row 5-9），向上移动
        if (piece.row > 4) {
            // 未过河（row > 4），只能前进（向上，row 减小）
            return (rowDiff === -1 && colDiff === 0);
        } else {
            // 已过河（row <= 4），可以前进或横移
            return (rowDiff === -1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
        }
    } else {
        // 黑方卒，在上方（row 0-4），向下移动
        if (piece.row < 5) {
            // 未过河（row < 5），只能前进（向下，row 增加）
            return (rowDiff === 1 && colDiff === 0);
        } else {
            // 已过河（row >= 5），可以前进或横移
            return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
        }
    }
}

/**
 * 检查是否在九宫格内
 */
function isInPalace(row, col, side) {
    if (col < 3 || col > 5) {
        return false;
    }

    if (side === PieceSide.RED) {
        // 红方九宫格：7-9行（下方）
        return row >= 7 && row <= 9;
    } else {
        // 黑方九宫格：0-2行（上方）
        return row >= 0 && row <= 2;
    }
}

/**
 * 检查是否过河
 */
function hasCrossedRiver(row, side) {
    if (side === PieceSide.RED) {
        // 红方在下方（row 5-9），过河到上方（row <= 4）
        return row <= 4;
    } else {
        // 黑方在上方（row 0-4），过河到下方（row >= 5）
        return row >= 5;
    }
}

/**
 * 检查路径是否清晰（无障碍）
 */
function isPathClear(row1, col1, row2, col2) {
    return countPiecesBetween(row1, col1, row2, col2) === 0;
}

/**
 * 计算两点之间的棋子数量
 */
function countPiecesBetween(row1, col1, row2, col2) {
    let count = 0;
    
    if (row1 === row2) {
        // 横向移动
        const minCol = Math.min(col1, col2);
        const maxCol = Math.max(col1, col2);
        for (let col = minCol + 1; col < maxCol; col++) {
            if (board[row1][col] !== null) {
                count++;
            }
        }
    } else if (col1 === col2) {
        // 纵向移动
        const minRow = Math.min(row1, row2);
        const maxRow = Math.max(row1, row2);
        for (let row = minRow + 1; row < maxRow; row++) {
            if (board[row][col1] !== null) {
                count++;
            }
        }
    }
    
    return count;
}

/**
 * 检查移动后是否会导致将帅对脸
 */
function wouldCauseKingsFace(piece, newRow, newCol) {
    // 临时移动棋子
    const oldRow = piece.row;
    const oldCol = piece.col;
    const capturedPiece = board[newRow][newCol];
    
    board[oldRow][oldCol] = null;
    board[newRow][newCol] = piece;
    piece.row = newRow;
    piece.col = newCol;
    
    // 检查将帅是否对脸
    const redKing = pieces.find(p => p.side === 'red' && p.type === 'king' && !p.isCaptured);
    const blackKing = pieces.find(p => p.side === 'black' && p.type === 'king' && !p.isCaptured);
    
    let kingsFace = false;
    if (redKing && blackKing && redKing.col === blackKing.col) {
        // 检查中间是否有棋子
        const piecesBetween = countPiecesBetween(redKing.row, redKing.col, blackKing.row, blackKing.col);
        if (piecesBetween === 0) {
            kingsFace = true;
        }
    }
    
    // 恢复棋子位置
    piece.row = oldRow;
    piece.col = oldCol;
    board[oldRow][oldCol] = piece;
    board[newRow][newCol] = capturedPiece;
    
    return kingsFace;
}

/**
 * 获取棋子所有合法移动
 */
function getValidMoves(piece) {
    const moves = [];
    
    for (let row = 0; row < BOARD_CONFIG.rows; row++) {
        for (let col = 0; col < BOARD_CONFIG.cols; col++) {
            if (isValidMove(piece, row, col)) {
                moves.push({ row, col });
            }
        }
    }
    
    return moves;
}

/**
 * 检查是否可以吃掉目标棋子
 */
function canCapture(piece, targetPiece) {
    // 检查是否是己方棋子
    if (targetPiece.side === piece.side) {
        return false;
    }

    // 检查目标棋子是否是帅/将，如果有士保护则无法被吃
    if (targetPiece.type === 'king') {
        const targetSideAdvisors = pieces.filter(p =>
            p.side === targetPiece.side &&
            p.type === 'advisor' &&
            !p.isCaptured
        );
        if (targetSideAdvisors.length > 0) {
            console.log('目标棋子是帅/将，且有士保护，无法吃掉');
            return false;
        }
    }

    // 检查目标棋子是否有护盾
    if (targetPiece.hasShield) {
        console.log('目标棋子有护盾，无法吃掉');
        return false;
    }

    // 检查目标棋子是否免疫
    if (targetPiece.isImmune) {
        console.log('目标棋子免疫，无法吃掉');
        return false;
    }

    // 检查移动是否合法
    return isValidMove(piece, targetPiece.row, targetPiece.col);
}

/**
 * 处理吃子时的防御机制
 */
function handleCaptureWithDefense(piece, targetPiece) {
    if (targetPiece.defense > 0) {
        // 减少防御值
        targetPiece.defense--;
        console.log(`棋子 ${targetPiece.name} 防御值减少，剩余: ${targetPiece.defense}`);
        return false; // 此次攻击没有吃掉棋子
    }
    
    // 防御值为0，可以吃掉
    return true;
}