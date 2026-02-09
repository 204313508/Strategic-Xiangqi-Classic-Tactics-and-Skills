/**
 * 游戏核心逻辑
 * Core game logic
 */

// 游戏状态
const GameState = {
    BOARD: 'board',           // 棋盘状态
    RED_TURN: 'red_turn',     // 红方回合
    BLACK_TURN: 'black_turn', // 黑方回合
    GAME_OVER: 'game_over'    // 游戏结束
};

// 当前游戏状态
let currentGameState = GameState.BOARD;
let currentTurn = 'red';  // 'red' 或 'black'
let selectedPiece = null;
let availableMoves = [];
let gameHistory = [];

// 玩家阵营（'red' 或 'black'）
let playerSide = null;

// 是否翻转棋盘（黑方视角）
let boardFlipped = false;

/**
 * 显示阵营选择界面
 */
function showSideSelection() {
    console.log('显示阵营选择界面');

    // 创建阵营选择弹窗
    const modal = document.createElement('div');
    modal.className = 'side-selection-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>🎮 选择你的阵营</h2>
            <p style="text-align: center; color: #666; margin-bottom: 30px;">
                请选择你要使用的阵营
            </p>
            <div class="side-selection-container">
                <div class="side-card side-red" data-side="red">
                    <div class="side-icon">🔴</div>
                    <h3>红方</h3>
                    <p>先手，棋子在下方</p>
                </div>
                <div class="side-card side-black" data-side="black">
                    <div class="side-icon">⚫</div>
                    <h3>黑方</h3>
                    <p>后手，棋子在上方</p>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // 添加点击事件
    modal.querySelectorAll('.side-card').forEach(card => {
        card.addEventListener('click', () => {
            const side = card.dataset.side;
            selectSide(side);
            modal.remove();
        });
    });
}

/**
 * 选择阵营
 */
function selectSide(side) {
    console.log('选择阵营:', side === 'red' ? '红方' : '黑方');
    playerSide = side;

    // 设置棋盘是否翻转
    boardFlipped = (side === 'black');

    // 设置当前回合
    currentTurn = 'red';  // 红方总是先手
    currentGameState = GameState.RED_TURN;

    // 清空选中状态
    selectedPiece = null;
    availableMoves = [];
    gameHistory = [];

    // 清除移动虚影
    clearMoveGhost();

    // 清除上一步移动标记
    clearLastMoveMarker();

    // 重新初始化棋盘和棋子
    resetBoard();
    resetPieces();

    // 渲染棋盘
    renderBoard();

    // 重置技能系统
    resetSkillForNewTurn();

    // 检查是否是AI回合
    const isAITurn = (currentTurn !== playerSide);
    if (isAITurn) {
        // AI回合：AI选择技能并执行移动
        if (availableSkills.length > 0) {
            const randomIndex = Math.floor(Math.random() * availableSkills.length);
            selectSkill(availableSkills[randomIndex]);
        }
        executeAITurn();
    } else {
        // 玩家回合：显示技能选择界面
        showCurrentTurnSkillSelection();
    }

    // 更新UI显示
    updateTurnDisplay();
    updatePlayerInfo();
}

/**
 * 更新玩家信息显示
 */
function updatePlayerInfo() {
    const playerInfo = document.getElementById('player-info');
    if (playerInfo) {
        playerInfo.textContent = `你选择的是：${playerSide === 'red' ? '🔴 红方' : '⚫ 黑方'}`;
    }
}

/**
 * 开始新游戏
 */
function startNewGame() {
    console.log('开始新游戏');
    // 不直接开始，先显示阵营选择
    showSideSelection();
}

/**
 * 切换回合
 */
function switchTurn() {
    if (currentGameState === GameState.GAME_OVER) return;

    currentTurn = currentTurn === 'red' ? 'black' : 'red';
    currentGameState = currentTurn === 'red' ? GameState.RED_TURN : GameState.BLACK_TURN;

    console.log(`切换回合: ${currentTurn === 'red' ? '红方' : '黑方'}`);

    updateTurnDisplay();

    // 重置技能系统（每回合重新抽取3个技能）
    resetSkillForNewTurn();

    // 如果是AI回合，AI自动选择技能并执行
    const isAITurn = (currentTurn !== playerSide);
    if (isAITurn) {
        // AI回合：直接选择技能（不显示弹窗），然后立即执行AI行动
        if (availableSkills.length > 0) {
            const randomIndex = Math.floor(Math.random() * availableSkills.length);
            selectSkill(availableSkills[randomIndex]);
        }
        // 立即执行AI行动（无延迟）
        executeAITurn();
    } else {
        // 玩家回合：延迟0.4秒后显示技能选择界面
        setTimeout(() => {
            showCurrentTurnSkillSelection();
        }, 400);
    }
}

/**
 * 更新回合显示
 */
function updateTurnDisplay() {
    const turnDisplay = document.getElementById('turn-display');
    if (turnDisplay) {
        turnDisplay.textContent = currentTurn === 'red' ? '红方回合' : '黑方回合';
        turnDisplay.className = currentTurn === 'red' ? 'turn-red' : 'turn-black';
    }
}

/**
 * 重新开始游戏
 */
function restartGame() {
    if (confirm('确定要重新开始游戏吗？')) {
        startNewGame();
    }
}

/**
 * 悔棋
 */
function undoMove() {
    if (gameHistory.length === 0) {
        showMessage('没有可以悔棋的步骤');
        return;
    }

    if (currentTurn === 'black') {
        showMessage('AI思考中，无法悔棋');
        return;
    }
    
    // 恢复上一步
    const lastMove = gameHistory.pop();
    restoreBoardState(lastMove.previousState);
    
    // 切换回合
    switchTurn();
}

/**
 * 保存游戏状态
 */
function saveGameState() {
    return {
        board: JSON.parse(JSON.stringify(board)),
        pieces: JSON.parse(JSON.stringify(pieces)),
        currentTurn: currentTurn,
        selectedPiece: selectedPiece,
        availableMoves: availableMoves
    };
}

/**
 * 恢复游戏状态
 */
function restoreBoardState(state) {
    board = JSON.parse(JSON.stringify(state.board));
    pieces = JSON.parse(JSON.stringify(state.pieces));
    currentTurn = state.currentTurn;
    selectedPiece = state.selectedPiece;
    availableMoves = state.availableMoves;
    
    // 重新渲染棋盘
    renderBoard();
}