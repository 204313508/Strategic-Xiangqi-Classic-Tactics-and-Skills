/**
 * AI对战系统
 * AI battle system
 */

// AI难度级别
const AIDifficulty = {
    EASY: 'easy',
    MEDIUM: 'medium',
    HARD: 'hard'
};

// 当前AI难度
let currentDifficulty = AIDifficulty.MEDIUM;

// 棋子价值评估
const PIECE_VALUES = {
    king: 10000,
    rook: 100,
    cannon: 45,
    knight: 40,
    elephant: 20,
    advisor: 20,
    pawn: 10
};

/**
 * 初始化AI
 */
function initAI() {
    console.log('初始化AI系统...');
    currentDifficulty = AIDifficulty.HARD;  // AI永远为困难模式
    console.log('AI系统初始化完成，难度: 困难');
}

/**
 * 执行AI回合
 */
function executeAITurn() {
    console.log('AI回合开始...');

    // 显示AI思考中
    showAIThinking();

    try {
        // AI决策
        const decision = makeAIDecision();

        // 隐藏AI思考中
        hideAIThinking();

        // 执行决策
        if (decision) {
            executeAIDecision(decision);
        } else {
            console.log('AI无路可走，检查游戏是否结束');
            // AI无路可走，检查游戏是否结束
            checkGameOver();
        }
    } catch (error) {
        console.error('AI决策失败:', error);
        hideAIThinking();
    }
}

/**
 * 显示AI思考中
 */
function showAIThinking() {
    const thinkingElement = document.getElementById('ai-thinking');
    if (thinkingElement) {
        thinkingElement.style.display = 'block';
    }
}

/**
 * 隐藏AI思考中
 */
function hideAIThinking() {
    const thinkingElement = document.getElementById('ai-thinking');
    if (thinkingElement) {
        thinkingElement.style.display = 'none';
    }
}

/**
 * AI决策
 */
function makeAIDecision() {
    console.log('AI正在思考...');

    // 确定AI的阵营（与玩家相反）
    const aiSide = playerSide === 'red' ? 'black' : 'red';

    // 获取所有AI的棋子
    const myPieces = pieces.filter(p =>
        p.side === aiSide &&
        !p.isCaptured &&
        p.canMove !== false
    );

    console.log(`AI可用棋子数量: ${myPieces.length}`);

    if (myPieces.length === 0) {
        console.log('AI没有可用棋子');
        return null;
    }

    // 生成所有可能的移动
    const allMoves = [];
    myPieces.forEach(piece => {
        const moves = getValidMoves(piece);
        console.log(`棋子 ${piece.name} (${piece.row}, ${piece.col}) 的合法移动数量: ${moves.length}`);
        moves.forEach(move => {
            allMoves.push({
                piece: piece,
                toRow: move.row,
                toCol: move.col,
                value: evaluateMove(piece, move.row, move.col)
            });
        });
    });

    console.log(`AI总可用移动数量: ${allMoves.length}`);

    if (allMoves.length === 0) {
        console.log('AI没有合法移动');
        return null;
    }

    // 根据难度选择移动
    let selectedMove;
    switch (currentDifficulty) {
        case AIDifficulty.EASY:
            // 简单：随机选择
            selectedMove = allMoves[Math.floor(Math.random() * allMoves.length)];
            break;
        case AIDifficulty.MEDIUM:
            // 中等：选择前50%价值的移动
            allMoves.sort((a, b) => b.value - a.value);
            const topHalf = Math.floor(allMoves.length * 0.5);
            selectedMove = allMoves[Math.floor(Math.random() * topHalf)];
            break;
        case AIDifficulty.HARD:
            // 困难：选择最优移动
            allMoves.sort((a, b) => b.value - a.value);
            selectedMove = allMoves[0];
            break;
    }

    console.log('AI选择移动:', selectedMove.piece.name, `从 (${selectedMove.piece.row}, ${selectedMove.piece.col}) 到 (${selectedMove.toRow}, ${selectedMove.toCol})`, `价值: ${selectedMove.value}`);

    return selectedMove;
}

/**
 * 评估移动价值
 */
function evaluateMove(piece, toRow, toCol) {
    let value = 0;

    // 确定AI的阵营
    const aiSide = playerSide === 'red' ? 'black' : 'red';
    const playerSideOpposite = playerSide;

    // 检查是否吃子
    const targetPiece = getPieceAt(toRow, toCol);
    if (targetPiece) {
        // 检查是否可以真的吃掉目标棋子
        if (!canCapture(piece, targetPiece)) {
            // 如果无法吃掉（有护盾、免疫或士保护），大幅降低价值
            console.log(`AI评估: 目标棋子 ${targetPiece.name} 无法被吃，降低价值`);
            value -= 10000;  // 设置为负值，避免选择此移动
            return value;
        }
        value += PIECE_VALUES[targetPiece.type] * 10;
    }

    // 检查是否移动到更有利的位置
    value += evaluatePosition(piece, toRow, toCol);

    // 检查是否威胁到敌方帅/将
    const threats = getThreatsToKing(playerSideOpposite);
    if (threats.length > 0) {
        value += 500;
    }

    // 检查是否保护己方帅/将
    const myKing = pieces.find(p => p.side === aiSide && p.type === 'king' && !p.isCaptured);
    if (myKing) {
        const threatsToMyKing = getThreatsToKing(aiSide);
        if (threatsToMyKing.length > 0) {
            // 简化处理：移动后如果威胁减少，加分
            value += 100;
        }
    }

    return value;
}

/**
 * 评估位置价值
 */
function evaluatePosition(piece, row, col) {
    let positionValue = 0;

    // 根据棋子类型评估位置
    switch (piece.type) {
        case 'pawn':
            // 兵过河后价值增加
            if (piece.side === 'red' && row <= 4) {
                positionValue += 10;
            } else if (piece.side === 'black' && row >= 5) {
                positionValue += 10;
            }
            // 兵越接近敌方帅/将价值越高
            if (piece.side === 'red') {
                positionValue += (9 - row) * 2;
            } else {
                positionValue += row * 2;
            }
            break;
        case 'knight':
            // 马在中心价值更高
            const centerCol = 4;
            positionValue += (5 - Math.abs(col - centerCol)) * 2;
            break;
        case 'cannon':
            // 炮在中间位置价值更高
            if (col >= 2 && col <= 6) {
                positionValue += 5;
            }
            break;
        case 'rook':
            // 车在开放区域价值更高
            const openRow = countPiecesInRow(row) <= 2;
            const openCol = countPiecesInCol(col) <= 2;
            if (openRow || openCol) {
                positionValue += 10;
            }
            break;
    }

    return positionValue;
}

/**
 * 计算某行的棋子数量
 */
function countPiecesInRow(row) {
    let count = 0;
    for (let col = 0; col < BOARD_CONFIG.cols; col++) {
        if (board[row][col] !== null) {
            count++;
        }
    }
    return count;
}

/**
 * 计算某列的棋子数量
 */
function countPiecesInCol(col) {
    let count = 0;
    for (let row = 0; row < BOARD_CONFIG.rows; row++) {
        if (board[row][col] !== null) {
            count++;
        }
    }
    return count;
}

/**
 * 获取威胁到指定方帅/将的棋子
 */
function getThreatsToKing(side) {
    const enemySide = side === PieceSide.RED ? PieceSide.BLACK : PieceSide.RED;
    const threats = [];
    
    // 找到该方的帅/将
    const king = pieces.find(p => p.side === side && p.type === 'king' && !p.isCaptured);
    if (!king) {
        return threats;
    }
    
    // 检查敌方所有棋子是否威胁到帅/将
    const enemyPieces = pieces.filter(p => p.side === enemySide && !p.isCaptured);
    enemyPieces.forEach(piece => {
        if (isValidMove(piece, king.row, king.col)) {
            threats.push(piece);
        }
    });
    
    return threats;
}

/**
 * 执行AI决策
 */
function executeAIDecision(decision) {
    if (!decision) {
        console.log('AI无路可走');
        checkGameOver();
        return;
    }

    const { piece, toRow, toCol } = decision;

    // 保存原始位置（用于播放移动动画）
    const fromRow = piece.row;
    const fromCol = piece.col;

    console.log(`AI移动 ${piece.name} 从 (${piece.row}, ${piece.col}) 到 (${toRow}, ${toCol})`);

    // 检查目标位置是否有棋子
    const targetPiece = getPieceAt(toRow, toCol);

    // 检查是否可以吃子
    let attackSuccess = true;
    if (targetPiece) {
        if (!canCapture(piece, targetPiece)) {
            console.log('AI无法吃掉该棋子（有护盾或免疫）');
            // 尝试其他移动
            return;
        }

        // 处理防御机制
        if (!handleCaptureWithDefense(piece, targetPiece)) {
            // 攻击没有成功（防御值>0），只播放特效，不移动棋子
            attackSuccess = false;
            console.log('攻击被防御，播放特效但不移动');
        }
    }

    // 如果攻击成功，执行移动
    let capturedPiece = null;
    if (attackSuccess) {
        // 保存游戏状态
        const previousState = saveGameState();

        // 执行移动
        capturedPiece = movePiece(piece, toRow, toCol);

        // 更新护盾状态
        updateShieldStatus();

        // 记录历史
        gameHistory.push({
            previousState: previousState,
            move: { piece, toRow, toCol, fromRow, fromCol },
            capturedPiece: capturedPiece
        });

        // 立即重新渲染棋盘
        renderBoard();

        // 隐藏目标位置的棋子，让动画可见
        const targetPieceElement = document.querySelector(`[data-piece-id="${piece.id}"]`);
        if (targetPieceElement) {
            targetPieceElement.style.opacity = '0';
        }
    }

    // 显示移动虚影（在棋盘渲染后）
    showMoveGhost(piece, fromRow, fromCol);

    // 播放移动动画特效（无论攻击是否成功都播放）
    playMoveAnimation(piece, fromRow, fromCol, toRow, toCol);

    // 动画结束后，恢复棋子的显示
    if (attackSuccess) {
        setTimeout(() => {
            const targetPieceElement = document.querySelector(`[data-piece-id="${piece.id}"]`);
            if (targetPieceElement) {
                targetPieceElement.style.opacity = '1';
            }
        }, 650); // 稍微长于动画时间（600ms）
    }

    // 找到棋子元素并添加发光效果
    const pieceElement = document.querySelector(`[data-piece-id="${piece.id}"]`);
    if (pieceElement) {
        playPieceGlowEffect(pieceElement);
    }

    // 显示上一步移动标记
    showLastMoveMarker(fromRow, fromCol, toRow, toCol);

    // 检查游戏是否结束
    if (currentGameState === GameState.GAME_OVER) {
        return;
    }

    // 检查是否有苦肉计效果（允许移动两次）
    const doubleMoveEffect = activeSkillEffects.find(e => e.type === 'double_move');
    if (doubleMoveEffect) {
        console.log('AI苦肉计生效：可以再移动一次');
        // 移除 double_move 效果（只能用一次）
        activeSkillEffects = activeSkillEffects.filter(e => e.type !== 'double_move');
        // 不切换回合，AI 继续执行
        setTimeout(() => {
            executeAITurn();
        }, 1000);
        return;
    }

    // 等待动画完成和用户看清特效后，再切换回合
    setTimeout(() => {
        // 清理过期的技能效果
        cleanExpiredSkillEffects();

        // 切换回合
        switchTurn();
    }, 850); // 动画650ms完成 + 200ms让用户看清特效
}

/**
 * 检查游戏是否结束
 */
function checkGameOver() {
    const aiSide = playerSide === 'red' ? 'black' : 'red';
    const playerSideCurrent = playerSide;

    // 检查玩家是否有合法移动
    const playerPieces = pieces.filter(p => p.side === playerSideCurrent && !p.isCaptured && p.canMove !== false);
    let playerHasValidMove = false;
    for (const piece of playerPieces) {
        const moves = getValidMoves(piece);
        if (moves.length > 0) {
            playerHasValidMove = true;
            break;
        }
    }

    // 检查AI是否有合法移动
    const aiPieces = pieces.filter(p => p.side === aiSide && !p.isCaptured && p.canMove !== false);
    let aiHasValidMove = false;
    for (const piece of aiPieces) {
        const moves = getValidMoves(piece);
        if (moves.length > 0) {
            aiHasValidMove = true;
            break;
        }
    }

    // 判断游戏是否结束
    if (!playerHasValidMove || !aiHasValidMove) {
        if (!playerHasValidMove && !aiHasValidMove) {
            console.log('双方都无法移动，游戏平局');
            endGame('draw');
        } else if (!playerHasValidMove) {
            console.log('玩家无法移动，AI获胜');
            endGame(aiSide);
        } else {
            console.log('AI无法移动，玩家获胜');
            endGame(playerSideCurrent);
        }
    }
}

/**
 * AI技能使用
 */
function useAISkill() {
    // 简单实现：AI随机选择一个可用技能
    const availableAISkills = skillPool.filter(skill => skill.uses > 0);
    
    if (availableAISkills.length === 0) {
        return;
    }
    
    // 根据难度决定是否使用技能
    let useSkill = false;
    switch (currentDifficulty) {
        case AIDifficulty.EASY:
            useSkill = Math.random() < 0.2; // 20%概率使用
            break;
        case AIDifficulty.MEDIUM:
            useSkill = Math.random() < 0.5; // 50%概率使用
            break;
        case AIDifficulty.HARD:
            useSkill = Math.random() < 0.8; // 80%概率使用
            break;
    }
    
    if (useSkill) {
        const skill = availableAISkills[Math.floor(Math.random() * availableAISkills.length)];
        console.log(`AI使用技能: ${skill.name}`);
        skill.execute();
    }
}

/**
 * 设置AI难度
 */
function setAIDifficulty(difficulty) {
    currentDifficulty = difficulty;
    console.log('AI难度设置为:', difficulty);
}