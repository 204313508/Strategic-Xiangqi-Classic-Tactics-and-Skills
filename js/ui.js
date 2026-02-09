/**
 * 界面交互系统
 * UI interaction system
 */

/**
 * 初始化UI
 */
function initUI() {
    console.log('初始化UI系统...');
    
    // 绑定事件
    bindEvents();
    
    // 初始化显示
    updateTurnDisplay();
    
    console.log('UI系统初始化完成');
}

/**
 * 绑定事件
 */
function bindEvents() {
    // 棋盘点击事件
    const boardElement = document.getElementById('chess-board');
    if (boardElement) {
        boardElement.addEventListener('click', handleBoardClick);
    }

    // 重新开始按钮
    const restartButton = document.getElementById('restart-button');
    if (restartButton) {
        restartButton.addEventListener('click', restartGame);
    }

    // 悔棋按钮
    const undoButton = document.getElementById('undo-button');
    if (undoButton) {
        undoButton.addEventListener('click', undoMove);
    }
}

/**
 * 处理棋盘点击
 */
function handleBoardClick(event) {
    // 检查是否是玩家的回合
    const isPlayerTurn = (currentTurn === playerSide);
    if (!isPlayerTurn) {
        return;
    }

    const cell = getCellFromPosition(event.offsetX, event.offsetY);
    if (!cell) {
        return;
    }

    // 检查是否正在选择技能目标
    if (skillTargetSelection && skillTargetSelection.active) {
        const handled = handleSkillTargetSelection(cell.row, cell.col);
        if (handled) {
            return;
        }
    }

    handleMoveClick(cell.row, cell.col);
}

/**
 * 处理移动点击
 */
function handleMoveClick(row, col) {
    // 检查是否是玩家的回合
    const isPlayerTurn = (currentTurn === playerSide);
    if (!isPlayerTurn) {
        return;
    }

    const clickedPiece = getPieceAt(row, col);

    // 如果点击的是己方棋子（玩家的棋子）
    if (clickedPiece && clickedPiece.side === playerSide) {
        selectPiece(clickedPiece);
        return;
    }

    // 如果已选中棋子，尝试移动
    if (selectedPiece) {
        // 检查是否是合法移动
        const isValid = availableMoves.some(move => move.row === row && move.col === col);

        if (isValid) {
            executeMove(selectedPiece, row, col);
        } else {
            // 取消选中
            deselectPiece();
        }
    }
}

/**
 * 处理棋子点击
 */
function handlePieceClick(piece) {
    // 检查是否是玩家的回合
    const isPlayerTurn = (currentTurn === playerSide);
    if (!isPlayerTurn) {
        return;
    }

    // 检查是否正在选择技能目标
    if (skillTargetSelection && skillTargetSelection.active) {
        handleSkillTargetSelection(piece.row, piece.col);
        return;
    }

    // 如果点击的是己方棋子（玩家的棋子）
    if (piece.side === playerSide) {
        selectPiece(piece);
    } else if (selectedPiece) {
        // 如果点击的是敌方棋子，尝试吃子
        const isValid = availableMoves.some(move => move.row === piece.row && move.col === piece.col);

        if (isValid) {
            executeMove(selectedPiece, piece.row, piece.col);
        } else {
            deselectPiece();
        }
    }
}

/**
 * 选中棋子
 */
function selectPiece(piece) {
    // 清除之前的选中
    deselectPiece();
    
    selectedPiece = piece;
    
    // 获取合法移动
    availableMoves = getValidMoves(piece);
    
    // 播放选中特效
    playSelectEffect(piece);
    
    // 显示可移动位置
    showAvailableMoves(availableMoves);
    
    // 重新渲染棋盘
    renderBoard();
}

/**
 * 取消选中
 */
function deselectPiece() {
    selectedPiece = null;
    availableMoves = [];
    
    // 清除特效
    clearSelectEffect();
    clearAvailableMoves();
    
    // 重新渲染棋盘
    renderBoard();
}

/**
 * 执行移动
 */
function executeMove(piece, toRow, toCol) {
    console.log(`移动 ${piece.name} 从 (${piece.row}, ${piece.col}) 到 (${toRow}, ${toCol})`);

    // 保存原始位置（用于播放移动动画）
    const fromRow = piece.row;
    const fromCol = piece.col;

    // 检查目标位置是否有棋子
    const targetPiece = getPieceAt(toRow, toCol);

    // 检查是否可以吃子
    let attackSuccess = true;
    if (targetPiece) {
        if (!canCapture(piece, targetPiece)) {
            showMessage('无法吃掉该棋子');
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
    }

    // 取消选中
    deselectPiece();

    // 显示移动虚影（在棋盘渲染后）
    showMoveGhost(piece, fromRow, fromCol);

    // 如果攻击成功，隐藏目标位置的棋子，让动画可见
    if (attackSuccess) {
        const targetPieceElement = document.querySelector(`[data-piece-id="${piece.id}"]`);
        if (targetPieceElement) {
            targetPieceElement.style.opacity = '0';
        }
    }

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
        console.log('苦肉计生效：可以再移动一次');
        showMessage('苦肉计：可以再移动一次！', 2000);
        // 移除 double_move 效果（只能用一次）
        activeSkillEffects = activeSkillEffects.filter(e => e.type !== 'double_move');
        // 不切换回合，允许继续移动
        return;
    }

    // 等待动画完成和用户看清特效后，再切换回合
    setTimeout(() => {
        // 清理过期的技能效果
        cleanExpiredSkillEffects();

        // 切换回合（如果游戏未结束）
        if (currentGameState !== GameState.GAME_OVER) {
            switchTurn();
        }
    }, 850); // 动画650ms完成 + 200ms让用户看清特效
}

/**
 * 结束游戏
 */
function endGame(winner) {
    console.log('游戏结束，获胜方:', winner === 'red' ? '红方' : '黑方');

    currentGameState = GameState.GAME_OVER;

    // 播放游戏结束特效
    playGameOverEffect(winner);
}

/**
 * 清理过期的技能效果
 */
function cleanExpiredSkillEffects() {
    // 减少所有效果的持续时间
    activeSkillEffects = activeSkillEffects.filter(effect => {
        effect.duration--;
        
        // 如果效果过期，执行清理
        if (effect.duration <= 0) {
            cleanSkillEffect(effect);
            return false;
        }
        
        return true;
    });
}

/**
 * 清理技能效果
 */
function cleanSkillEffect(effect) {
    console.log('清理技能效果:', effect.type);

    switch (effect.type) {
        case 'surround_wei':
            // 恢复敌方帅/将的移动能力（使用保存的 enemySide）
            const enemySide = effect.enemySide;  // 使用保存的敌方阵营
            const enemyKing = pieces.find(p =>
                p.side === enemySide &&
                p.type === 'king' &&
                !p.isCaptured
            );
            if (enemyKing) {
                enemyKing.canMove = true;
                console.log(`恢复 ${enemySide === PieceSide.RED ? '红方' : '黑方'}帅/将的移动能力`);
            }
            break;
        case 'golden_cicada':
            // 移除棋子的免疫状态
            if (effect.pieceId) {
                const piece = pieces.find(p => p.id === effect.pieceId);
                if (piece) {
                    piece.isImmune = false;
                }
            }
            break;
        case 'double_cannon':
        case 'double_move':
            // 这些技能效果在回合结束后自动失效，不需要额外清理
            break;
    }

    // 重新渲染棋盘
    renderBoard();
}

/**
 * 显示提示信息
 */
function showMessage(message, duration = 3000) {
    const messageElement = document.createElement('div');
    messageElement.className = 'game-message';
    messageElement.textContent = message;
    
    document.body.appendChild(messageElement);
    
    setTimeout(() => {
        messageElement.remove();
    }, duration);
}