/**
 * 技能系统
 * Skills system
 */

// 技能类型
const SkillType = {
    ATTACK: 'attack',     // 进攻类
    DEFENSE: 'defense',   // 防守类
    MOVEMENT: 'movement', // 移动类
    SPECIAL: 'special'    // 特殊类
};

// 技能池
const skillPool = [
    {
        id: 'double_rook',
        name: '双车错',
        type: SkillType.ATTACK,
        description: '两个车在同一行/列时，摧毁该行/列所有敌方棋子',
        uses: 1,
        cooldown: 0,
        execute: executeDoubleRook
    },
    {
        id: 'knight_cold',
        name: '车马冷着',
        type: SkillType.ATTACK,
        description: '车和马同时移动，马可以跳过障碍',
        uses: 1,
        cooldown: 0,
        execute: executeKnightCold
    },
    {
        id: 'double_cannon',
        name: '炮打隔山',
        type: SkillType.ATTACK,
        description: '炮可以隔两个棋子攻击（增强射程）',
        uses: 1,
        cooldown: 0,
        execute: executeDoubleCannon
    },
    {
        id: 'knight_cannon',
        name: '马后炮',
        type: SkillType.ATTACK,
        description: '马移动后，炮可以立即移动到马之前的位置',
        uses: 1,
        cooldown: 0,
        execute: executeKnightCannon
    },
    {
        id: 'bitter_meat',
        name: '苦肉计',
        type: SkillType.DEFENSE,
        description: '牺牲一个棋子，本回合可移动两次',
        uses: 1,
        cooldown: 0,
        execute: executeBitterMeat
    },
    {
        id: 'golden_cicada',
        name: '金蝉脱壳',
        type: SkillType.DEFENSE,
        description: '选择一个棋子，本回合免疫被吃',
        uses: 1,
        cooldown: 0,
        execute: executeGoldenCicada
    },
    {
        id: 'solid_fortress',
        name: '固若金汤',
        type: SkillType.DEFENSE,
        description: '选择一个棋子，永久+1防御（需两击才能吃）',
        uses: 1,
        cooldown: 0,
        execute: executeSolidFortress
    },
    {
        id: 'divine_travel',
        name: '神行太保',
        type: SkillType.MOVEMENT,
        description: '选择一个棋子，本回合可移动两格',
        uses: 1,
        cooldown: 0,
        execute: executeDivineTravel
    },
    {
        id: 'borrow_body',
        name: '借尸还魂',
        type: SkillType.MOVEMENT,
        description: '重新放置一个被吃的己方棋子（在原位置）',
        uses: 1,
        cooldown: 0,
        execute: executeBorrowBody
    },
    {
        id: 'graft_flower',
        name: '移花接木',
        type: SkillType.MOVEMENT,
        description: '交换两个己方棋子的位置',
        uses: 1,
        cooldown: 0,
        execute: executeGraftFlower
    },
    {
        id: 'lure_tiger',
        name: '调虎离山',
        type: SkillType.SPECIAL,
        description: '强制敌方一个棋子移动到指定空位',
        uses: 1,
        cooldown: 0,
        execute: executeLureTiger
    },
    {
        id: 'surround_wei',
        name: '围魏救赵',
        type: SkillType.SPECIAL,
        description: '敌方本回合无法移动帅/将',
        uses: 1,
        cooldown: 0,
        execute: executeSurroundWei
    }
];

// 当前可用的技能
let availableSkills = [];
let selectedSkill = null;
let activeSkillEffects = [];

// 技能目标选择状态
let skillTargetSelection = {
    active: false,           // 是否正在选择目标
    skillId: null,           // 当前正在选择目标的技能ID
    selectionType: null,     // 选择类型：'single', 'double', 'enemy_then_empty'
    selectedPieces: [],      // 已选择的棋子
    targetCount: 0,          // 需要选择的目标数量
    filter: null,            // 筛选函数，用于过滤可选择的棋子
    callback: null           // 选择完成后的回调函数
};

/**
 * 初始化技能系统
 */
function initSkills() {
    console.log('初始化技能系统...');
    availableSkills = [];
    selectedSkill = null;
    activeSkillEffects = [];
    console.log('技能系统初始化完成');
}

/**
 * 随机抽取3个技能
 */
function drawRandomSkills() {
    const shuffled = [...skillPool].sort(() => 0.5 - Math.random());
    availableSkills = shuffled.slice(0, 3);
    
    console.log('随机抽取的技能:', availableSkills.map(s => s.name));
    
    return availableSkills;
}

/**
 * 显示技能选择界面
 */
function showSkillSelection() {
    const skills = drawRandomSkills();

    // 创建技能选择弹窗
    const modal = document.createElement('div');
    modal.className = 'skill-selection-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <!-- 装饰元素 -->
            <div class="modal-decoration">
                <span class="lantern-left">🏮</span>
                <span class="cloud-left">☁️</span>
            </div>

            <!-- 标题区域 -->
            <div class="modal-header">
                <div class="header-decoration">
                    <span class="horse-icon">🐴</span>
                </div>
                <h2>选择你的技能</h2>
                <p class="header-subtitle">本回合仅限使用一次</p>
            </div>

            <!-- 技能卡片容器 -->
            <div class="skills-container">
                ${skills.map((skill, index) => `
                    <div class="skill-card" data-skill-index="${index}">
                        <div class="skill-card-decoration">
                            <span class="sparkle">✨</span>
                        </div>
                        <div class="skill-icon">${getSkillIcon(skill.type)}</div>
                        <div class="skill-info">
                            <h3>${skill.name}</h3>
                            <span class="skill-type">${getSkillTypeName(skill.type)}</span>
                        </div>
                        <p class="skill-description">${skill.description}</p>
                        <div class="skill-card-footer">
                            <span class="skill-hint">点击选择</span>
                        </div>
                    </div>
                `).join('')}
            </div>

            <!-- 装饰元素 -->
            <div class="modal-decoration bottom">
                <span class="cloud-right">☁️</span>
                <span class="lantern-right">🏮</span>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // 添加点击事件
    modal.querySelectorAll('.skill-card').forEach((card, index) => {
        card.addEventListener('click', () => {
            // 添加选中动画
            card.classList.add('selected');
            setTimeout(() => {
                selectSkill(skills[index]);
                modal.remove();
            }, 300);
        });
    });
}

/**
 * 获取技能图标
 */
function getSkillIcon(type) {
    const icons = {
        attack: '⚔️',
        defense: '🛡️',
        movement: '🏃',
        special: '✨'
    };
    return icons[type] || '❓';
}

/**
 * 获取技能类型名称
 */
function getSkillTypeName(type) {
    const names = {
        attack: '进攻类',
        defense: '防守类',
        movement: '移动类',
        special: '特殊类'
    };
    return names[type] || '未知';
}

/**
 * 选择技能
 */
function selectSkill(skill) {
    selectedSkill = skill;
    console.log('选择技能:', skill.name);

    // 立即激活技能
    activateSkill();
}

/**
 * 激活技能
 */
function activateSkill() {
    if (!selectedSkill) {
        showMessage('请先选择技能');
        return;
    }

    // 保存技能信息（用于播放特效）
    const skillToPlay = selectedSkill;

    console.log('激活技能:', skillToPlay.name);

    // 执行技能效果
    skillToPlay.execute();

    // 检查是否启动了目标选择
    if (skillTargetSelection && skillTargetSelection.active) {
        // 如果需要玩家选择目标，不立即清空技能和播放特效
        // 等待目标选择完成后再处理
        console.log('技能需要玩家选择目标，等待选择完成...');
        return;
    }

    // 如果不需要选择目标，立即处理技能完成逻辑
    completeSkillActivation(skillToPlay);
}

/**
 * 完成技能激活（播放特效、清空技能）
 */
function completeSkillActivation(skill) {
    console.log('技能激活完成:', skill.name);

    // 技能使用后立即失效（技能仅当回合有效）
    selectedSkill.uses = 0;
    selectedSkill = null;

    // 播放技能特效
    playSkillEffect(skill);

    // 清空可用技能，防止重复使用
    availableSkills = [];
}

/**
 * 每回合开始时重置技能
 * 重新抽取3个随机技能供选择
 */
function resetSkillForNewTurn() {
    console.log('每回合重置技能系统...');

    // 清空之前的技能
    selectedSkill = null;
    availableSkills = [];

    // 清理过期的技能效果
    activeSkillEffects = [];

    // 重新抽取3个随机技能
    drawRandomSkills();

    console.log('本回合可用技能:', availableSkills.map(s => s.name));
}

/**
 * 显示本回合的技能选择界面
 */
function showCurrentTurnSkillSelection() {
    // 只在玩家回合显示技能选择界面
    // AI回合的技能选择已经在switchTurn中处理
    const isAITurn = (currentTurn !== playerSide);
    if (isAITurn) {
        return;
    }

    // 玩家回合，显示技能选择界面
    const skills = availableSkills;

    // 创建技能选择弹窗
    const modal = document.createElement('div');
    modal.className = 'skill-selection-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <!-- 装饰元素 -->
            <div class="modal-decoration">
                <span class="lantern-left">🏮</span>
                <span class="cloud-left">☁️</span>
            </div>

            <!-- 标题区域 -->
            <div class="modal-header">
                <div class="header-decoration">
                    <span class="horse-icon">🐴</span>
                </div>
                <h2>本回合选择技能</h2>
                <p class="header-subtitle">技能仅当回合有效，请选择一个技能使用</p>
            </div>

            <!-- 技能卡片容器 -->
            <div class="skills-container">
                ${skills.map((skill, index) => `
                    <div class="skill-card" data-skill-index="${index}">
                        <div class="skill-card-decoration">
                            <span class="sparkle">✨</span>
                        </div>
                        <div class="skill-icon">${getSkillIcon(skill.type)}</div>
                        <div class="skill-info">
                            <h3>${skill.name}</h3>
                            <span class="skill-type">${getSkillTypeName(skill.type)}</span>
                        </div>
                        <p class="skill-description">${skill.description}</p>
                        <div class="skill-card-footer">
                            <span class="skill-hint">点击选择</span>
                        </div>
                    </div>
                `).join('')}
            </div>

            <!-- 装饰元素 -->
            <div class="modal-decoration bottom">
                <span class="cloud-right">☁️</span>
                <span class="lantern-right">🏮</span>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // 添加点击事件
    modal.querySelectorAll('.skill-card').forEach((card, index) => {
        card.addEventListener('click', () => {
            // 添加选中动画
            card.classList.add('selected');
            setTimeout(() => {
                selectSkill(skills[index]);
                modal.remove();
            }, 300);
        });
    });
}

/**
 * 启动技能目标选择模式
 * @param {string} skillId - 技能ID
 * @param {string} selectionType - 选择类型：'single', 'double', 'enemy_then_empty'
 * @param {number} targetCount - 需要选择的目标数量
 * @param {function} filter - 筛选函数，用于过滤可选择的棋子
 * @param {function} callback - 选择完成后的回调函数
 */
function startSkillTargetSelection(skillId, selectionType, targetCount, filter, callback) {
    console.log('启动技能目标选择:', skillId, selectionType, targetCount);

    skillTargetSelection = {
        active: true,
        skillId: skillId,
        selectionType: selectionType,
        selectedPieces: [],
        targetCount: targetCount,
        filter: filter,
        callback: callback
    };

    // 高亮可选择的棋子
    highlightSelectablePieces(filter);
}

/**
 * 高亮可选择的棋子
 * @param {function} filter - 筛选函数
 */
function highlightSelectablePieces(filter) {
    // 获取所有棋子元素
    const pieceElements = document.querySelectorAll('[data-piece-id]');

    pieceElements.forEach(element => {
        const pieceId = parseInt(element.dataset.pieceId);
        const piece = pieces.find(p => p.id === pieceId);

        if (piece && filter(piece)) {
            element.classList.add('selectable-for-skill');
        }
    });
}

/**
 * 清除技能选择高亮
 */
function clearSkillSelectionHighlight() {
    const selectableElements = document.querySelectorAll('.selectable-for-skill');
    selectableElements.forEach(element => {
        element.classList.remove('selectable-for-skill');
    });
}

/**
 * 处理技能目标选择
 * @param {number} row - 行
 * @param {number} col - 列
 */
function handleSkillTargetSelection(row, col) {
    if (!skillTargetSelection.active) {
        return false;
    }

    const clickedPiece = getPieceAt(row, col);

    // 处理不同的选择类型
    switch (skillTargetSelection.selectionType) {
        case 'single':
            // 单个棋子选择
            if (clickedPiece && skillTargetSelection.filter(clickedPiece)) {
                skillTargetSelection.selectedPieces.push(clickedPiece);
                finishSkillTargetSelection();
            }
            break;

        case 'double':
            // 两个棋子选择
            if (clickedPiece && skillTargetSelection.filter(clickedPiece)) {
                // 检查是否已经选择过这个棋子
                const alreadySelected = skillTargetSelection.selectedPieces.some(p => p.id === clickedPiece.id);
                if (!alreadySelected) {
                    skillTargetSelection.selectedPieces.push(clickedPiece);

                    // 检查是否已经选择了足够数量的棋子
                    if (skillTargetSelection.selectedPieces.length >= skillTargetSelection.targetCount) {
                        finishSkillTargetSelection();
                    } else {
                        // 更新提示信息
                        showMessage('请选择第二个要交换的棋子');
                    }
                }
            }
            break;

        case 'enemy_then_empty':
            // 先选择敌方棋子，再选择空位
            if (skillTargetSelection.selectedPieces.length === 0) {
                // 选择敌方棋子
                if (clickedPiece && skillTargetSelection.filter(clickedPiece)) {
                    skillTargetSelection.selectedPieces.push(clickedPiece);
                    showMessage('请选择目标空位');
                }
            } else {
                // 选择空位
                if (!clickedPiece) {
                    skillTargetSelection.selectedPieces.push({ row, col });
                    finishSkillTargetSelection();
                }
            }
            break;

        case 'position':
            // 选择任意位置（用于神行太保）
            // 检查是否有可用位置限制
            if (skillTargetSelection.availablePositions) {
                const isValid = skillTargetSelection.availablePositions.some(
                    pos => pos.row === row && pos.col === col
                );
                if (isValid) {
                    skillTargetSelection.selectedPieces.push({ row, col });
                    finishSkillTargetSelection();
                } else {
                    showMessage('请选择两格以内的位置');
                }
            } else {
                skillTargetSelection.selectedPieces.push({ row, col });
                finishSkillTargetSelection();
            }
            break;
    }

    return skillTargetSelection.active;
}

/**
 * 完成技能目标选择
 */
function finishSkillTargetSelection() {
    console.log('技能目标选择完成:', skillTargetSelection.selectedPieces);

    // 保存回调函数和选中的棋子
    const callback = skillTargetSelection.callback;
    const selectedPieces = [...skillTargetSelection.selectedPieces];
    const skillId = skillTargetSelection.skillId;

    // 清除选择状态
    skillTargetSelection = {
        active: false,
        skillId: null,
        selectionType: null,
        selectedPieces: [],
        targetCount: 0,
        filter: null,
        callback: null
    };

    // 清除高亮
    clearSkillSelectionHighlight();

    // 调用回调函数（执行技能效果）
    if (callback) {
        callback(selectedPieces);
    }

    // 技能执行完成后，播放特效并清空技能
    // 查找对应的技能
    const skill = availableSkills.find(s => s.id === skillId);
    if (skill) {
        completeSkillActivation(skill);
    }
}

/**
 * 取消技能目标选择
 */
function cancelSkillTargetSelection() {
    console.log('取消技能目标选择');

    skillTargetSelection = {
        active: false,
        skillId: null,
        selectionType: null,
        selectedPieces: [],
        targetCount: 0,
        filter: null,
        callback: null
    };

    clearSkillSelectionHighlight();
}

// ==================== 技能实现函数 ====================

/**
 * 双车错：两个车在同一行/列时，摧毁该行/列所有敌方棋子
 */
function executeDoubleRook() {
    console.log('执行技能：双车错');
    
    // 找到己方所有车
    const myRooks = pieces.filter(p => 
        p.side === currentTurn && 
        p.type === PieceType.ROOK && 
        !p.isCaptured
    );
    
    if (myRooks.length < 2) {
        showMessage('需要至少两个车才能使用此技能');
        return;
    }
    
    // 检查是否有两个车在同一行或同一列
    let destroyAllInRow = null;
    let destroyAllInCol = null;
    
    for (let i = 0; i < myRooks.length; i++) {
        for (let j = i + 1; j < myRooks.length; j++) {
            const rook1 = myRooks[i];
            const rook2 = myRooks[j];
            
            if (rook1.row === rook2.row) {
                destroyAllInRow = rook1.row;
                break;
            }
            if (rook1.col === rook2.col) {
                destroyAllInCol = rook1.col;
                break;
            }
        }
    }
    
    if (!destroyAllInRow && !destroyAllInCol) {
        showMessage('没有两个车在同一行或同一列');
        return;
    }
    
    // 摧毁该行/列的所有敌方棋子
    const enemySide = currentTurn === PieceSide.RED ? PieceSide.BLACK : PieceSide.RED;
    let destroyedCount = 0;
    
    pieces.forEach(piece => {
        if (piece.side === enemySide && !piece.isCaptured) {
            if ((destroyAllInRow !== null && piece.row === destroyAllInRow) ||
                (destroyAllInCol !== null && piece.col === destroyAllInCol)) {
                capturePiece(piece);
                destroyedCount++;
            }
        }
    });
    
    console.log(`双车错摧毁了 ${destroyedCount} 个敌方棋子`);
}

/**
 * 车马冷着：车和马同时移动，马可以跳过障碍
 */
function executeKnightCold() {
    console.log('执行技能：车马冷着');

    // 找到己方所有马和车
    const myKnights = pieces.filter(p =>
        p.side === currentTurn &&
        p.type === PieceType.KNIGHT &&
        !p.isCaptured
    );

    const myRooks = pieces.filter(p =>
        p.side === currentTurn &&
        p.type === PieceType.ROOK &&
        !p.isCaptured
    );

    if (myKnights.length === 0) {
        showMessage('没有马可以使用此技能');
        return;
    }

    if (myRooks.length === 0) {
        showMessage('没有车可以使用此技能');
        return;
    }

    // 随机选择一个马和一个车
    const knight = myKnights[Math.floor(Math.random() * myKnights.length)];
    const rook = myRooks[Math.floor(Math.random() * myRooks.length)];

    // 获取所有可能的马的位置（忽略蹩马腿）
    const knightMoves = [];
    const knightDirections = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
    ];

    knightDirections.forEach(([dRow, dCol]) => {
        const newRow = knight.row + dRow;
        const newCol = knight.col + dCol;
        const targetPiece = getPieceAt(newRow, newCol);

        if (newRow >= 0 && newRow < BOARD_CONFIG.rows &&
            newCol >= 0 && newCol < BOARD_CONFIG.cols &&
            (!targetPiece || targetPiece.side !== currentTurn)) {
            knightMoves.push({ row: newRow, col: newCol });
        }
    });

    // 获取所有可能的车的位置
    const rookMoves = getValidMoves(rook);

    if (knightMoves.length === 0) {
        showMessage('马无法移动');
        return;
    }

    if (rookMoves.length === 0) {
        showMessage('车无法移动');
        return;
    }

    // 随机移动马
    const knightMove = knightMoves[Math.floor(Math.random() * knightMoves.length)];
    const knightOldRow = knight.row;
    const knightOldCol = knight.col;
    movePiece(knight, knightMove.row, knightMove.col);
    console.log(`马从 (${knightOldRow}, ${knightOldCol}) 移动到 (${knightMove.row}, ${knightMove.col})`);

    // 随机移动车
    const rookMove = rookMoves[Math.floor(Math.random() * rookMoves.length)];
    const rookOldRow = rook.row;
    const rookOldCol = rook.col;
    movePiece(rook, rookMove.row, rookMove.col);
    console.log(`车从 (${rookOldRow}, ${rookOldCol}) 移动到 (${rookMove.row}, ${rookMove.col})`);

    // 重新渲染棋盘
    renderBoard();

    // 播放移动动画
    playMoveAnimation(knight, knightOldRow, knightOldCol, knightMove.row, knightMove.col);
    playMoveAnimation(rook, rookOldRow, rookOldCol, rookMove.row, rookMove.col);
}

/**
 * 炮打隔山：炮可以隔两个棋子攻击
 */
function executeDoubleCannon() {
    console.log('执行技能：炮打隔山');

    // 检查是否有炮
    const myCannons = pieces.filter(p =>
        p.side === currentTurn &&
        p.type === 'cannon' &&
        !p.isCaptured
    );

    if (myCannons.length === 0) {
        showMessage('没有炮可以使用此技能');
        return;
    }

    // 标记本回合所有炮可以隔两个棋子攻击
    activeSkillEffects.push({
        type: 'double_cannon',
        duration: 1
    });

    showMessage('本回合你的炮可以隔两个棋子攻击');
}

/**
 * 马后炮：马移动后，炮可以立即移动到马之前的位置
 */
function executeKnightCannon() {
    console.log('执行技能：马后炮');

    // 找到己方所有马和炮
    const myKnights = pieces.filter(p =>
        p.side === currentTurn &&
        p.type === 'knight' &&
        !p.isCaptured
    );

    const myCannons = pieces.filter(p =>
        p.side === currentTurn &&
        p.type === 'cannon' &&
        !p.isCaptured
    );

    if (myKnights.length === 0) {
        showMessage('没有马可以使用此技能');
        return;
    }

    if (myCannons.length === 0) {
        showMessage('没有炮可以使用此技能');
        return;
    }

    // 随机选择一个马和一个炮
    const knight = myKnights[Math.floor(Math.random() * myKnights.length)];
    const cannon = myCannons[Math.floor(Math.random() * myCannons.length)];

    // 保存马的原始位置
    const knightOriginalRow = knight.row;
    const knightOriginalCol = knight.col;

    // 获取马的所有合法移动
    const knightMoves = getValidMoves(knight);
    if (knightMoves.length === 0) {
        showMessage('马无法移动');
        return;
    }

    // 随机移动马
    const knightMove = knightMoves[Math.floor(Math.random() * knightMoves.length)];
    movePiece(knight, knightMove.row, knightMove.col);
    console.log(`马从 (${knightOriginalRow}, ${knightOriginalCol}) 移动到 (${knightMove.row}, ${knightMove.col})`);

    // 将炮移动到马之前的原始位置
    const cannonOldRow = cannon.row;
    const cannonOldCol = cannon.col;
    movePiece(cannon, knightOriginalRow, knightOriginalCol);
    console.log(`炮从 (${cannonOldRow}, ${cannonOldCol}) 移动到马之前的位置 (${knightOriginalRow}, ${knightOriginalCol})`);

    // 重新渲染棋盘
    renderBoard();

    // 播放移动动画
    playMoveAnimation(knight, knightOriginalRow, knightOriginalCol, knightMove.row, knightMove.col);
    playMoveAnimation(cannon, cannonOldRow, cannonOldCol, knightOriginalRow, knightOriginalCol);
}

/**
 * 苦肉计：牺牲一个棋子，本回合可移动两次
 */
function executeBitterMeat() {
    console.log('执行技能：苦肉计');

    // 检查是否有可牺牲的棋子
    const myPieces = pieces.filter(p =>
        p.side === currentTurn &&
        p.type !== 'king' &&
        !p.isCaptured
    );

    if (myPieces.length === 0) {
        showMessage('没有可以牺牲的棋子');
        return;
    }

    // 显示提示信息
    showMessage('请选择要牺牲的棋子');

    // 启动目标选择模式
    startSkillTargetSelection(
        'bitter_meat',
        'single',
        1,
        (piece) => piece.side === currentTurn && piece.type !== PieceType.KING && !piece.isCaptured,
        (selectedPieces) => {
            const pieceToSacrifice = selectedPieces[0];
            capturePiece(pieceToSacrifice);
            console.log(`牺牲棋子: ${pieceToSacrifice.name}`);

            // 标记本回合可以移动两次
            activeSkillEffects.push({
                type: 'double_move',
                duration: 1
            });

            renderBoard();
        }
    );
}

/**
 * 金蝉脱壳：选择一个棋子，本回合免疫被吃
 */
function executeGoldenCicada() {
    console.log('执行技能：金蝉脱壳');

    // 检查是否有可选择的棋子
    const myPieces = pieces.filter(p =>
        p.side === currentTurn &&
        !p.isCaptured
    );

    if (myPieces.length === 0) {
        alert('没有可以免疫的棋子');
        return;
    }

    // 显示提示信息
    showMessage('请选择要免疫的棋子');

    // 启动目标选择模式
    startSkillTargetSelection(
        'golden_cicada',
        'single',
        1,
        (piece) => piece.side === currentTurn && !piece.isCaptured,
        (selectedPieces) => {
            const pieceToImmune = selectedPieces[0];
            pieceToImmune.isImmune = true;
            console.log(`棋子 ${pieceToImmune.name} 本回合免疫被吃`);

            // 标记敌方回合结束后移除免疫（duration = 2，覆盖玩家和敌方两个回合）
            activeSkillEffects.push({
                type: 'golden_cicada',
                duration: 2,
                pieceId: pieceToImmune.id
            });

            renderBoard();
        }
    );
}

/**

 * 固若金汤：选择一个棋子，永久+1防御（需两击才能吃）

 */
function executeSolidFortress() {
    console.log('执行技能：固若金汤');

    // 检查是否有可选择的棋子
    const myPieces = pieces.filter(p =>
        p.side === currentTurn &&
        !p.isCaptured
    );

    if (myPieces.length === 0) {
        showMessage('没有可以加防御的棋子');
        return;
    }

    // 显示提示信息
    showMessage('请选择要加防御的棋子');

    // 启动目标选择模式
    startSkillTargetSelection(
        'solid_fortress',
        'single',
        1,
        (piece) => piece.side === currentTurn && !piece.isCaptured,
        (selectedPieces) => {
            const pieceToDefend = selectedPieces[0];
            pieceToDefend.defense = 1;
            console.log(`棋子 ${pieceToDefend.name} 获得+1防御`);

            renderBoard();
        }
    );
}

/**
 * 神行太保：选择一个棋子，本回合可移动两格
 */
function executeDivineTravel() {
    console.log('执行技能：神行太保');

    // 检查是否有可移动的棋子
    const myPieces = pieces.filter(p =>
        p.side === currentTurn &&
        !p.isCaptured
    );

    if (myPieces.length === 0) {
        showMessage('没有可以移动的棋子');
        return;
    }

    // 启动目标选择模式（先选择棋子，再选择位置）
    let selectedPiece = null;

    // 第一步：选择棋子
    showMessage('请选择要移动的棋子');

    // 直接设置技能选择状态
    skillTargetSelection = {
        active: true,
        skillId: 'divine_travel',  // 保持原始技能ID
        selectionType: 'single',
        selectedPiece: null,
        selectedPieces: [],
        targetCount: 1,
        filter: (piece) => piece.side === currentTurn && !piece.isCaptured,
        callback: (selectedPieces) => {
            selectedPiece = selectedPieces[0];
            console.log(`选择棋子: ${selectedPiece.name}`);

            // 第二步：选择目标位置（限制在两格内）
            showMessage('请选择目标位置（两格以内）');

            // 计算可移动的位置（曼哈顿距离 <= 2）
            const availablePositions = [];
            for (let row = 0; row < BOARD_CONFIG.rows; row++) {
                for (let col = 0; col < BOARD_CONFIG.cols; col++) {
                    const distance = Math.abs(row - selectedPiece.row) + Math.abs(col - selectedPiece.col);
                    if (distance <= 2 && distance > 0) {
                        const targetPiece = getPieceAt(row, col);
                        if (!targetPiece || targetPiece.side !== currentTurn) {
                            availablePositions.push({ row, col });
                        }
                    }
                }
            }

            if (availablePositions.length === 0) {
                showMessage('没有可移动的位置');
                return;
            }

            // 更新选择状态为位置选择
            skillTargetSelection = {
                active: true,
                skillId: 'divine_travel',  // 保持原始技能ID
                selectionType: 'position',
                selectedPiece: selectedPiece,
                selectedPieces: [],
                targetCount: 1,
                availablePositions: availablePositions, // 限制可选位置
                filter: (row, col) => {
                    // 检查位置是否在可用范围内
                    return availablePositions.some(pos => pos.row === row && pos.col === col);
                },
                callback: (positions) => {
                    const targetPos = positions[0];
                    const oldRow = selectedPiece.row;
                    const oldCol = selectedPiece.col;
                    movePiece(selectedPiece, targetPos.row, targetPos.col);
                    console.log(`棋子 ${selectedPiece.name} 从 (${oldRow}, ${oldCol}) 移动到 (${targetPos.row}, ${targetPos.col})`);

                    // 重新渲染棋盘
                    renderBoard();

                    // 播放移动动画
                    playMoveAnimation(selectedPiece, oldRow, oldCol, targetPos.row, targetPos.col);
                }
            };
        }
    };

    // 高亮可选择的棋子
    highlightSelectablePieces(skillTargetSelection.filter);
}

/**
 * 借尸还魂：重新放置一个被吃的己方棋子（在原位置）
 */
function executeBorrowBody() {
    console.log('执行技能：借尸还魂');
    
    // 找到所有被吃的己方棋子
    const capturedPieces = pieces.filter(p => 
        p.side === currentTurn && 
        p.isCaptured
    );
    
    if (capturedPieces.length === 0) {
        showMessage('没有可以复活的棋子');
        return;
    }
    
    // 复活第一个被吃的棋子
    const pieceToRevive = capturedPieces[0];
    pieceToRevive.isCaptured = false;
    board[pieceToRevive.row][pieceToRevive.col] = pieceToRevive;
    
    console.log(`复活棋子: ${pieceToRevive.name}`);
    
    // 重新渲染棋盘
    renderBoard();
}

/**
 * 移花接木：交换两个己方棋子的位置
 */
function executeGraftFlower() {
    console.log('执行技能：移花接木');

    // 检查是否有足够的棋子
    const myPieces = pieces.filter(p =>
        p.side === currentTurn &&
        !p.isCaptured
    );

    if (myPieces.length < 2) {
        showMessage('需要至少两个棋子才能使用此技能');
        return;
    }

    // 显示提示信息
    showMessage('请选择第一个要交换的棋子');

    // 启动目标选择模式（选择两个棋子）
    startSkillTargetSelection(
        'graft_flower',
        'double',
        2,
        (piece) => piece.side === currentTurn && !piece.isCaptured,
        (selectedPieces) => {
            const piece1 = selectedPieces[0];
            const piece2 = selectedPieces[1];

            // 交换位置
            const piece1OldRow = piece1.row;
            const piece1OldCol = piece1.col;
            const piece2OldRow = piece2.row;
            const piece2OldCol = piece2.col;

            const tempRow = piece1.row;
            const tempCol = piece1.col;
            piece1.row = piece2.row;
            piece1.col = piece2.col;
            piece2.row = tempRow;
            piece2.col = tempCol;

            // 更新棋盘
            board[piece1.row][piece1.col] = piece1;
            board[piece2.row][piece2.col] = piece2;

            console.log(`交换 ${piece1.name} 和 ${piece2.name} 的位置`);

            // 重新渲染棋盘
            renderBoard();

            // 播放移动动画
            playMoveAnimation(piece1, piece1OldRow, piece1OldCol, piece1.row, piece1.col);
            playMoveAnimation(piece2, piece2OldRow, piece2OldCol, piece2.row, piece2.col);
        }
    );
}

/**
 * 调虎离山：强制敌方一个棋子移动到指定空位
 */
function executeLureTiger() {
    console.log('执行技能：调虎离山');

    // 检查是否有敌方棋子
    const enemySide = currentTurn === PieceSide.RED ? PieceSide.BLACK : PieceSide.RED;
    const enemyPieces = pieces.filter(p =>
        p.side === enemySide &&
        !p.isCaptured
    );

    if (enemyPieces.length === 0) {
        showMessage('没有敌方棋子');
        return;
    }

    // 显示提示信息
    showMessage('请选择要移动的敌方棋子');

    // 启动目标选择模式（先选择敌方棋子，再选择空位）
    startSkillTargetSelection(
        'lure_tiger',
        'enemy_then_empty',
        2,
        (piece) => piece.side === enemySide && !piece.isCaptured,
        (selectedPieces) => {
            const enemyPiece = selectedPieces[0];
            const targetPos = selectedPieces[1]; // { row, col }

            // 移动敌方棋子到指定空位
            const enemyPieceOldRow = enemyPiece.row;
            const enemyPieceOldCol = enemyPiece.col;

            board[enemyPiece.row][enemyPiece.col] = null;
            enemyPiece.row = targetPos.row;
            enemyPiece.col = targetPos.col;
            board[targetPos.row][targetPos.col] = enemyPiece;

            console.log(`敌方 ${enemyPiece.name} 从 (${enemyPieceOldRow}, ${enemyPieceOldCol}) 被移动到 (${targetPos.row}, ${targetPos.col})`);

            // 重新渲染棋盘
            renderBoard();

            // 播放移动动画
            playMoveAnimation(enemyPiece, enemyPieceOldRow, enemyPieceOldCol, targetPos.row, targetPos.col);
        }
    );
}

/**
 * 围魏救赵：敌方本回合无法移动帅/将
 */
function executeSurroundWei() {
    console.log('执行技能：围魏救赵');

    // 禁止敌方帅/将移动
    const enemySide = currentTurn === PieceSide.RED ? PieceSide.BLACK : PieceSide.RED;
    const enemyKing = pieces.find(p =>
        p.side === enemySide &&
        p.type === 'king' &&
        !p.isCaptured
    );

    if (enemyKing) {
        enemyKing.canMove = false;
    }

    // 标记效果（保存敌方阵营，用于后续恢复）
    activeSkillEffects.push({
        type: 'surround_wei',
        duration: 1,
        enemySide: enemySide  // 保存被禁用的敌方阵营
    });

    console.log('敌方帅/将被禁止移动');
}