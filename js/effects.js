/**
 * 特效系统
 * Effects system
 */

// 全局变量：跟踪当前的移动虚影元素
let currentMoveGhost = null;

/**
 * 初始化特效系统
 */
function initEffects() {
    console.log('初始化特效系统...');
    console.log('特效系统初始化完成');
}

/**
 * 播放吃子特效（小马欢呼）
 */
function playCaptureEffect(capturedPiece) {
    console.log('播放吃子特效');

    // 创建小马动画元素
    const horseAnimation = document.createElement('div');
    horseAnimation.className = 'capture-horse-animation';
    horseAnimation.innerHTML = '🐴';

    // 设置位置
    const position = getCellPosition(capturedPiece.row, capturedPiece.col);
    horseAnimation.style.position = 'absolute';
    horseAnimation.style.left = position.x + 'px';
    horseAnimation.style.top = position.y + 'px';
    horseAnimation.style.fontSize = '40px';
    horseAnimation.style.zIndex = '1000';
    horseAnimation.style.animation = 'horse-cheer 1s ease-out forwards';

    // 如果棋盘翻转，需要反向旋转以保持内容方向正确
    if (boardFlipped) {
        horseAnimation.style.transform = 'rotate(180deg)';
    }

    // 添加到棋盘
    const boardElement = document.getElementById('chess-board');
    if (boardElement) {
        boardElement.appendChild(horseAnimation);

        // 动画结束后移除
        setTimeout(() => {
            horseAnimation.remove();
        }, 1000);
    }
}

/**
 * 播放技能特效
 */
function playSkillEffect(skill) {
    console.log('播放技能特效:', skill.name);
    
    // 创建技能特效元素
    const skillEffect = document.createElement('div');
    skillEffect.className = 'skill-effect';
    skillEffect.innerHTML = `
        <div class="skill-effect-inner">
            <div class="skill-icon">${getSkillIcon(skill.type)}</div>
            <div class="skill-name">${skill.name}</div>
        </div>
    `;
    
    // 添加到页面
    document.body.appendChild(skillEffect);
    
    // 3秒后移除
    setTimeout(() => {
        skillEffect.remove();
    }, 3000);
}

/**
 * 播放移动动画
 */
function playMoveAnimation(piece, fromRow, fromCol, toRow, toCol) {
    console.log(`播放移动动画: ${piece.name} (${piece.type})`);

    const fromPosition = getCellPosition(fromRow, fromCol);
    const toPosition = getCellPosition(toRow, toCol);

    const boardElement = document.getElementById('chess-board');
    if (!boardElement) return;

    // 计算轨迹长度和角度
    const deltaX = toPosition.x - fromPosition.x;
    const deltaY = toPosition.y - fromPosition.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);

    // 创建棋子本身的移动动画
    playPieceMoveAnimation(piece, fromPosition, toPosition, boardElement);

    // 根据棋子类型播放不同的专属特效（使用字符串比较）
    switch (piece.type) {
        case 'cannon':
            playCannonAnimation(piece, fromPosition, toPosition, angle, boardElement);
            break;
        case 'knight':
            playKnightAnimation(piece, fromPosition, toPosition, boardElement);
            break;
        case 'rook':
            playRookAnimation(piece, fromPosition, toPosition, angle, distance, boardElement);
            break;
        case 'elephant':
            playElephantAnimation(piece, fromPosition, toPosition, distance, boardElement);
            break;
        case 'pawn':
        case 'advisor':
            playSwordAnimation(piece, fromPosition, toPosition, boardElement);
            break;
        case 'king':
            playKingAnimation(piece, fromPosition, toPosition, boardElement);
            break;
        default:
            // 默认动画
            playDefaultAnimation(fromPosition, toPosition, angle, distance, boardElement);
    }
}

function playPieceMoveAnimation(piece, fromPos, toPos, boardElement) {
    // 创建临时的棋子元素用于动画
    const movingPiece = document.createElement('div');
    movingPiece.className = `piece piece-${piece.side} piece-moving`;
    movingPiece.innerHTML = `<span class="piece-name">${piece.name}</span>`;
    movingPiece.style.position = 'absolute';
    movingPiece.style.left = (fromPos.x - BOARD_CONFIG.cellSize / 2) + 'px';
    movingPiece.style.top = (fromPos.y - BOARD_CONFIG.cellSize / 2) + 'px';
    movingPiece.style.width = (BOARD_CONFIG.cellSize - 8) + 'px';
    movingPiece.style.height = (BOARD_CONFIG.cellSize - 8) + 'px';
    movingPiece.style.borderRadius = '50%';
    movingPiece.style.background = 'radial-gradient(circle at 30% 30%, #FFF8DC, #DEB887)';
    movingPiece.style.border = `3px solid ${piece.side === 'red' ? '#C8102E' : '#2C2C2C'}`;
    movingPiece.style.color = piece.side === 'red' ? '#C8102E' : '#2C2C2C';
    movingPiece.style.display = 'flex';
    movingPiece.style.alignItems = 'center';
    movingPiece.style.justifyContent = 'center';
    movingPiece.style.fontWeight = 'bold';
    movingPiece.style.fontSize = '24px';
    movingPiece.style.fontFamily = "'KaiTi', '楷体', serif";
    movingPiece.style.zIndex = '50';
    movingPiece.style.transition = 'all 600ms ease-in-out';
    movingPiece.style.pointerEvents = 'none';

    // 如果棋盘翻转，临时元素需要旋转以保持文字方向正确
    // 棋盘容器已经 rotate(180deg)，临时棋子会自动跟着旋转
    // 所以需要再 rotate(180deg) 抵消，总共360度 = 0度，文字方向正确
    if (boardFlipped) {
        movingPiece.style.transform = 'rotate(180deg)';
    }

    boardElement.appendChild(movingPiece);

    // 强制重绘以确保初始位置正确
    movingPiece.offsetHeight;

    // 执行移动动画
    requestAnimationFrame(() => {
        movingPiece.style.left = (toPos.x - BOARD_CONFIG.cellSize / 2) + 'px';
        movingPiece.style.top = (toPos.y - BOARD_CONFIG.cellSize / 2) + 'px';
    });

    // 动画结束后移除临时元素
    setTimeout(() => {
        movingPiece.remove();
    }, 600);
}

/**
 * 炮的动画 - 炮弹飞行
 */
function playCannonAnimation(piece, fromPos, toPos, angle, boardElement) {
    // 创建炮弹元素
    const cannonball = document.createElement('div');
    cannonball.className = 'cannonball-animation';
    cannonball.innerHTML = '💥';
    cannonball.style.position = 'absolute';
    cannonball.style.left = fromPos.x + 'px';
    cannonball.style.top = fromPos.y + 'px';
    cannonball.style.fontSize = '30px';
    cannonball.style.zIndex = '100';
    cannonball.style.transition = 'all 0.3s ease-out';

    // 如果棋盘翻转，需要反向旋转以保持内容方向正确
    if (boardFlipped) {
        cannonball.style.transform = 'rotate(180deg)';
    }

    boardElement.appendChild(cannonball);

    // 强制重绘
    cannonball.offsetHeight;

    // 炮弹移动到目标位置
    setTimeout(() => {
        cannonball.style.left = toPos.x + 'px';
        cannonball.style.top = toPos.y + 'px';
    }, 10);

    // 添加爆炸效果
    setTimeout(() => {
        const explosion = document.createElement('div');
        explosion.className = 'cannon-explosion';
        explosion.innerHTML = '💥';
        explosion.style.position = 'absolute';
        explosion.style.left = toPos.x + 'px';
        explosion.style.top = toPos.y + 'px';
        explosion.style.fontSize = '50px';
        explosion.style.zIndex = '101';
        explosion.style.animation = 'cannon-explode 0.5s ease-out forwards';

        // 如果棋盘翻转，需要反向旋转
        if (boardFlipped) {
            explosion.style.transform = 'rotate(180deg)';
        }

        boardElement.appendChild(explosion);

        setTimeout(() => {
            explosion.remove();
        }, 500);
    }, 300);

    setTimeout(() => {
        cannonball.remove();
    }, 300);
}

/**
 * 马的动画 - 跳跃
 */
function playKnightAnimation(piece, fromPos, toPos, boardElement) {
    // 创建马的跳跃动画
    const horseJump = document.createElement('div');
    horseJump.className = 'knight-jump-animation';
    horseJump.innerHTML = '🐴';
    horseJump.style.position = 'absolute';
    horseJump.style.left = fromPos.x + 'px';
    horseJump.style.top = fromPos.y + 'px';
    horseJump.style.fontSize = '40px';
    horseJump.style.zIndex = '100';
    horseJump.style.transition = 'all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)';

    // 如果棋盘翻转，需要反向旋转以保持内容方向正确
    if (boardFlipped) {
        horseJump.style.transform = 'rotate(180deg)';
    }

    boardElement.appendChild(horseJump);

    // 跳跃到目标位置
    setTimeout(() => {
        horseJump.style.left = toPos.x + 'px';
        horseJump.style.top = toPos.y + 'px';
    }, 50);

    // 落地特效
    setTimeout(() => {
        const dust = document.createElement('div');
        dust.className = 'knight-dust';
        dust.innerHTML = '✨';
        dust.style.position = 'absolute';
        dust.style.left = toPos.x + 'px';
        dust.style.top = toPos.y + 'px';
        dust.style.fontSize = '35px';
        dust.style.zIndex = '101';
        dust.style.animation = 'dust-puff 0.5s ease-out forwards';

        // 如果棋盘翻转，需要反向旋转
        if (boardFlipped) {
            dust.style.transform = 'rotate(180deg)';
        }

        boardElement.appendChild(dust);

        setTimeout(() => {
            dust.remove();
        }, 500);
    }, 400);

    setTimeout(() => {
        horseJump.remove();
    }, 400);
}

/**
 * 车的动画 - 快速移动
 */
function playRookAnimation(piece, fromPos, toPos, angle, distance, boardElement) {
    // 如果棋盘翻转，需要转换坐标和角度
    let actualFromPos = fromPos;
    let actualToPos = toPos;
    let actualAngle = angle;

    if (boardFlipped) {
        const boardWidth = BOARD_CONFIG.cols * BOARD_CONFIG.cellSize;
        const boardHeight = BOARD_CONFIG.rows * BOARD_CONFIG.cellSize;
        actualFromPos = {
            x: boardWidth - fromPos.x,
            y: boardHeight - fromPos.y
        };
        actualToPos = {
            x: boardWidth - toPos.x,
            y: boardHeight - toPos.y
        };
        // 角度也需要反转（因为坐标系旋转了180度）
        actualAngle = (angle + 180) % 360;
    }

    // 创建快速移动轨迹
    const fastTrajectory = document.createElement('div');
    fastTrajectory.className = 'rook-trajectory';
    fastTrajectory.style.position = 'absolute';
    fastTrajectory.style.left = actualFromPos.x + 'px';
    fastTrajectory.style.top = actualFromPos.y + 'px';
    fastTrajectory.style.width = distance + 'px';
    fastTrajectory.style.height = '5px';
    fastTrajectory.style.transformOrigin = '0 50%';
    fastTrajectory.style.transform = `rotate(${actualAngle}deg)`;
    fastTrajectory.style.background = 'linear-gradient(90deg, rgba(255, 69, 0, 0.9), rgba(255, 140, 0, 0.3))';
    fastTrajectory.style.boxShadow = '0 0 15px rgba(255, 69, 0, 0.8)';
    fastTrajectory.style.zIndex = '5';
    fastTrajectory.style.animation = 'rook-speed 0.25s ease-out forwards';
    boardElement.appendChild(fastTrajectory);

    // 车的图标快速移动
    const carIcon = document.createElement('div');
    carIcon.className = 'rook-icon';
    carIcon.innerHTML = '🚗';
    carIcon.style.position = 'absolute';
    carIcon.style.left = actualFromPos.x + 'px';
    carIcon.style.top = actualFromPos.y + 'px';
    carIcon.style.fontSize = '30px';
    carIcon.style.zIndex = '100';
    carIcon.style.transition = 'all 0.25s linear';
    boardElement.appendChild(carIcon);

    setTimeout(() => {
        carIcon.style.left = actualToPos.x + 'px';
        carIcon.style.top = actualToPos.y + 'px';
    }, 10);

    // 刹车效果
    setTimeout(() => {
        const brake = document.createElement('div');
        brake.className = 'rook-brake';
        brake.innerHTML = '💨';
        brake.style.position = 'absolute';
        brake.style.left = actualToPos.x + 'px';
        brake.style.top = actualToPos.y + 'px';
        brake.style.fontSize = '40px';
        brake.style.zIndex = '101';
        brake.style.animation = 'brake-effect 0.5s ease-out forwards';
        boardElement.appendChild(brake);

        setTimeout(() => {
            brake.remove();
        }, 500);
    }, 250);

    setTimeout(() => {
        fastTrajectory.remove();
        carIcon.remove();
    }, 250);
}

/**
 * 象的动画 - 缓慢移动
 */
function playElephantAnimation(piece, fromPos, toPos, distance, boardElement) {
    // 如果棋盘翻转，需要转换坐标
    let actualFromPos = fromPos;
    let actualToPos = toPos;

    if (boardFlipped) {
        const boardWidth = BOARD_CONFIG.cols * BOARD_CONFIG.cellSize;
        const boardHeight = BOARD_CONFIG.rows * BOARD_CONFIG.cellSize;
        actualFromPos = {
            x: boardWidth - fromPos.x,
            y: boardHeight - fromPos.y
        };
        actualToPos = {
            x: boardWidth - toPos.x,
            y: boardHeight - toPos.y
        };
    }

    // 创建缓慢移动轨迹
    const slowTrajectory = document.createElement('div');
    slowTrajectory.className = 'elephant-trajectory';
    slowTrajectory.style.position = 'absolute';
    slowTrajectory.style.left = actualFromPos.x + 'px';
    slowTrajectory.style.top = actualFromPos.y + 'px';
    slowTrajectory.style.width = distance + 'px';
    slowTrajectory.style.height = '4px';
    const angle = Math.atan2(toPos.y - fromPos.y, toPos.x - fromPos.x) * (180 / Math.PI);
    const actualAngle = boardFlipped ? (angle + 180) % 360 : angle;
    slowTrajectory.style.transformOrigin = '0 50%';
    slowTrajectory.style.transform = `rotate(${actualAngle}deg)`;
    slowTrajectory.style.background = 'linear-gradient(90deg, rgba(139, 69, 19, 0.6), rgba(210, 180, 140, 0.2))';
    slowTrajectory.style.zIndex = '5';
    slowTrajectory.style.animation = 'elephant-slow 0.8s ease-in-out forwards';
    boardElement.appendChild(slowTrajectory);

    // 象的图标缓慢移动
    const elephantIcon = document.createElement('div');
    elephantIcon.className = 'elephant-icon';
    elephantIcon.innerHTML = '🐘';
    elephantIcon.style.position = 'absolute';
    elephantIcon.style.left = actualFromPos.x + 'px';
    elephantIcon.style.top = actualFromPos.y + 'px';
    elephantIcon.style.fontSize = '35px';
    elephantIcon.style.zIndex = '100';
    elephantIcon.style.transition = 'all 0.8s ease-in-out';
    boardElement.appendChild(elephantIcon);

    setTimeout(() => {
        elephantIcon.style.left = actualToPos.x + 'px';
        elephantIcon.style.top = actualToPos.y + 'px';
    }, 10);

    // 脚印效果
    for (let i = 1; i <= 3; i++) {
        setTimeout(() => {
            const footStep = document.createElement('div');
            footStep.className = 'elephant-footprint';
            footStep.innerHTML = '👣';
            footStep.style.position = 'absolute';
            const progress = i / 4;
            footStep.style.left = (actualFromPos.x + (actualToPos.x - actualFromPos.x) * progress) + 'px';
            footStep.style.top = (actualFromPos.y + (actualToPos.y - actualFromPos.y) * progress) + 'px';
            footStep.style.fontSize = '20px';
            footStep.style.zIndex = '99';
            footStep.style.opacity = '0.6';
            boardElement.appendChild(footStep);

            setTimeout(() => {
                footStep.remove();
            }, 500);
        }, i * 200);
    }

    setTimeout(() => {
        slowTrajectory.remove();
        elephantIcon.remove();
    }, 800);
}

/**
 * 兵和士的动画 - 带刀特效
 */
function playSwordAnimation(piece, fromPos, toPos, boardElement) {
    // 如果棋盘翻转，需要转换坐标
    let actualFromPos = fromPos;
    let actualToPos = toPos;

    if (boardFlipped) {
        const boardWidth = BOARD_CONFIG.cols * BOARD_CONFIG.cellSize;
        const boardHeight = BOARD_CONFIG.rows * BOARD_CONFIG.cellSize;
        actualFromPos = {
            x: boardWidth - fromPos.x,
            y: boardHeight - fromPos.y
        };
        actualToPos = {
            x: boardWidth - toPos.x,
            y: boardHeight - toPos.y
        };
    }

    // 创建剑的图标
    const sword = document.createElement('div');
    sword.className = 'sword-animation';
    sword.innerHTML = '⚔️';
    sword.style.position = 'absolute';
    sword.style.left = actualFromPos.x + 'px';
    sword.style.top = actualFromPos.y + 'px';
    sword.style.fontSize = '35px';
    sword.style.zIndex = '100';
    sword.style.transition = 'all 0.5s ease-out';
    sword.style.transform = 'rotate(0deg)';
    boardElement.appendChild(sword);

    // 剑的旋转和移动
    setTimeout(() => {
        sword.style.left = actualToPos.x + 'px';
        sword.style.top = actualToPos.y + 'px';
        sword.style.transform = 'rotate(360deg)';
    }, 10);

    // 刀光效果
    setTimeout(() => {
        const swordLight = document.createElement('div');
        swordLight.className = 'sword-light';
        swordLight.style.position = 'absolute';
        swordLight.style.left = actualToPos.x + 'px';
        swordLight.style.top = actualToPos.y + 'px';
        swordLight.style.width = '60px';
        swordLight.style.height = '60px';
        swordLight.style.borderRadius = '50%';
        swordLight.style.background = 'radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0) 70%)';
        swordLight.style.zIndex = '99';
        swordLight.style.animation = 'sword-flash 0.6s ease-out forwards';
        boardElement.appendChild(swordLight);

        setTimeout(() => {
            swordLight.remove();
        }, 600);
    }, 500);

    setTimeout(() => {
        sword.remove();
    }, 500);
}

/**
 * 将和帅的动画 - 旗子飘扬
 */
function playKingAnimation(piece, fromPos, toPos, boardElement) {
    // 如果棋盘翻转，需要转换坐标
    let actualFromPos = fromPos;
    let actualToPos = toPos;

    if (boardFlipped) {
        const boardWidth = BOARD_CONFIG.cols * BOARD_CONFIG.cellSize;
        const boardHeight = BOARD_CONFIG.rows * BOARD_CONFIG.cellSize;
        actualFromPos = {
            x: boardWidth - fromPos.x,
            y: boardHeight - fromPos.y
        };
        actualToPos = {
            x: boardWidth - toPos.x,
            y: boardHeight - toPos.y
        };
    }

    // 创建旗帜
    const flag = document.createElement('div');
    flag.className = 'king-flag-animation';
    flag.innerHTML = piece.side === 'red' ? '🚩' : '🏴';
    flag.style.position = 'absolute';
    flag.style.left = actualFromPos.x + 'px';
    flag.style.top = actualFromPos.y + 'px';
    flag.style.fontSize = '40px';
    flag.style.zIndex = '100';
    flag.style.transition = 'all 0.6s ease-out';
    boardElement.appendChild(flag);

    // 旗帜飘扬移动
    setTimeout(() => {
        flag.style.left = actualToPos.x + 'px';
        flag.style.top = actualToPos.y + 'px';
    }, 10);

    // 金色光环
    setTimeout(() => {
        const halo = document.createElement('div');
        halo.className = 'king-halo';
        halo.style.position = 'absolute';
        halo.style.left = (actualToPos.x - 30) + 'px';
        halo.style.top = (actualToPos.y - 30) + 'px';
        halo.style.width = '90px';
        halo.style.height = '90px';
        halo.style.borderRadius = '50%';
        halo.style.border = '3px solid #FFD700';
        halo.style.boxShadow = '0 0 20px #FFD700, 0 0 40px #FFD700';
        halo.style.zIndex = '99';
        halo.style.animation = 'halo-pulse 1s ease-out forwards';
        boardElement.appendChild(halo);

        setTimeout(() => {
            halo.remove();
        }, 1000);
    }, 600);

    setTimeout(() => {
        flag.remove();
    }, 600);
}

/**
 * 默认动画
 */
function playDefaultAnimation(fromPos, toPos, angle, distance, boardElement) {
    // 如果棋盘翻转，需要转换坐标和角度
    let actualFromPos = fromPos;
    let actualToPos = toPos;
    let actualAngle = angle;

    if (boardFlipped) {
        const boardWidth = BOARD_CONFIG.cols * BOARD_CONFIG.cellSize;
        const boardHeight = BOARD_CONFIG.rows * BOARD_CONFIG.cellSize;
        actualFromPos = {
            x: boardWidth - fromPos.x,
            y: boardHeight - fromPos.y
        };
        actualToPos = {
            x: boardWidth - toPos.x,
            y: boardHeight - toPos.y
        };
        // 角度也需要反转（因为坐标系旋转了180度）
        actualAngle = (angle + 180) % 360;
    }

    // 创建移动轨迹
    const trajectory = document.createElement('div');
    trajectory.className = 'move-trajectory';
    trajectory.style.position = 'absolute';
    trajectory.style.left = actualFromPos.x + 'px';
    trajectory.style.top = actualFromPos.y + 'px';
    trajectory.style.width = distance + 'px';
    trajectory.style.height = '3px';
    trajectory.style.transformOrigin = '0 50%';
    trajectory.style.transform = `rotate(${actualAngle}deg)`;
    trajectory.style.background = 'linear-gradient(90deg, rgba(255, 215, 0, 0.8), rgba(255, 215, 0, 0))';
    trajectory.style.boxShadow = '0 0 10px rgba(255, 215, 0, 0.5)';
    trajectory.style.zIndex = '5';
    trajectory.style.animation = 'trajectory-grow 0.5s ease-out forwards';
    boardElement.appendChild(trajectory);

    // 创建目标位置发光效果
    const glow = document.createElement('div');
    glow.className = 'move-glow';
    glow.style.position = 'absolute';
    glow.style.left = (actualToPos.x - BOARD_CONFIG.cellSize / 2) + 'px';
    glow.style.top = (actualToPos.y - BOARD_CONFIG.cellSize / 2) + 'px';
    glow.style.width = (BOARD_CONFIG.cellSize + 20) + 'px';
    glow.style.height = (BOARD_CONFIG.cellSize + 20) + 'px';
    glow.style.borderRadius = '50%';
    glow.style.background = 'radial-gradient(circle, rgba(255, 215, 0, 0.6) 0%, rgba(255, 215, 0, 0) 70%)';
    glow.style.zIndex = '1';
    glow.style.animation = 'glow-pulse 1s ease-out forwards';
    boardElement.appendChild(glow);

    // 动画结束后移除临时元素
    setTimeout(() => {
        trajectory.remove();
        glow.remove();
    }, 1500);
}

/**
 * 显示移动虚影
 */
function showMoveGhost(piece, fromRow, fromCol) {
    const boardElement = document.getElementById('chess-board');
    if (!boardElement) return;

    // 先清除旧的虚影（如果存在）
    if (currentMoveGhost) {
        currentMoveGhost.remove();
        currentMoveGhost = null;
    }

    const fromPosition = getCellPosition(fromRow, fromCol);

    // 创建虚影（保持显示，直到下一次移动）
    const ghost = document.createElement('div');
    ghost.className = 'move-ghost';
    ghost.innerHTML = `<span class="piece-name">${piece.name}</span>`;
    ghost.style.position = 'absolute';
    ghost.style.left = (fromPosition.x - BOARD_CONFIG.cellSize / 2) + 'px';
    ghost.style.top = (fromPosition.y - BOARD_CONFIG.cellSize / 2) + 'px';
    ghost.style.width = (BOARD_CONFIG.cellSize - 8) + 'px';
    ghost.style.height = (BOARD_CONFIG.cellSize - 8) + 'px';
    ghost.style.borderRadius = '50%';
    ghost.style.background = 'radial-gradient(circle at 30% 30%, #FFF8DC, #DEB887)';
    ghost.style.border = `3px solid ${piece.side === PieceSide.RED ? '#C8102E' : '#2C2C2C'}`;
    ghost.style.color = piece.side === PieceSide.RED ? '#C8102E' : '#2C2C2C';
    ghost.style.display = 'flex';
    ghost.style.alignItems = 'center';
    ghost.style.justifyContent = 'center';
    ghost.style.fontWeight = 'bold';
    ghost.style.fontSize = '24px';
    ghost.style.fontFamily = "'KaiTi', '楷体', serif";
    ghost.style.opacity = '0.4'; // 保持半透明，不会完全消失
    // 不设置淡出动画，虚影将一直显示
    boardElement.appendChild(ghost);
    currentMoveGhost = ghost; // 保存到全局变量
}

/**
 * 播放棋子发光特效
 */
function playPieceGlowEffect(pieceElement) {
    if (!pieceElement) return;

    pieceElement.style.animation = 'piece-glow 1s ease-out forwards';
    pieceElement.style.boxShadow = '0 0 20px 5px rgba(255, 215, 0, 0.8)';

    setTimeout(() => {
        pieceElement.style.animation = '';
        pieceElement.style.boxShadow = '';
    }, 1000);
}

/**
 * 显示上一步移动标记
 */
function showLastMoveMarker(fromRow, fromCol, toRow, toCol) {
    const boardElement = document.getElementById('chess-board');
    if (!boardElement) return;

    // 移除旧的标记
    const oldMarkers = boardElement.querySelectorAll('.last-move-marker');
    oldMarkers.forEach(marker => marker.remove());

    // 创建起点标记
    const fromMarker = document.createElement('div');
    fromMarker.className = 'last-move-marker';
    const fromPosition = getCellPosition(fromRow, fromCol);
    fromMarker.style.position = 'absolute';
    fromMarker.style.left = (fromPosition.x - 8) + 'px';
    fromMarker.style.top = (fromPosition.y - 8) + 'px';
    fromMarker.style.width = '16px';
    fromMarker.style.height = '16px';
    fromMarker.style.borderRadius = '50%';
    fromMarker.style.background = 'rgba(255, 215, 0, 0.5)';
    fromMarker.style.border = '2px solid #FFD700';
    fromMarker.style.zIndex = '2';
    boardElement.appendChild(fromMarker);

    // 创建终点标记
    const toMarker = document.createElement('div');
    toMarker.className = 'last-move-marker';
    const toPosition = getCellPosition(toRow, toCol);
    toMarker.style.position = 'absolute';
    toMarker.style.left = (toPosition.x - 8) + 'px';
    toMarker.style.top = (toPosition.y - 8) + 'px';
    toMarker.style.width = '16px';
    toMarker.style.height = '16px';
    toMarker.style.borderRadius = '50%';
    toMarker.style.background = 'rgba(255, 215, 0, 0.5)';
    toMarker.style.border = '2px solid #FFD700';
    toMarker.style.zIndex = '2';
    boardElement.appendChild(toMarker);
}

/**
 * 清除上一步移动标记
 */
function clearLastMoveMarker() {
    const boardElement = document.getElementById('chess-board');
    if (!boardElement) return;

    const markers = boardElement.querySelectorAll('.last-move-marker');
    markers.forEach(marker => marker.remove());
}

/**
 * 播放护盾特效
 */
function playShieldEffect(piece) {
    console.log('播放护盾特效');
    
    // 创建护盾光圈
    const shieldEffect = document.createElement('div');
    shieldEffect.className = 'shield-effect';
    shieldEffect.innerHTML = '🛡️';
    
    // 设置位置
    const position = getCellPosition(piece.row, piece.col);
    shieldEffect.style.position = 'absolute';
    shieldEffect.style.left = position.x + 'px';
    shieldEffect.style.top = position.y + 'px';
    shieldEffect.style.fontSize = '50px';
    shieldEffect.style.zIndex = '999';
    shieldEffect.style.animation = 'shield-pulse 2s infinite';
    
    // 添加到棋盘
    const boardElement = document.getElementById('chess-board');
    if (boardElement) {
        boardElement.appendChild(shieldEffect);
    }
}

/**
 * 播放游戏结束特效
 */
function playGameOverEffect(winner) {
    console.log('播放游戏结束特效');
    
    // 创建游戏结束弹窗
    const gameOverModal = document.createElement('div');
    gameOverModal.className = 'game-over-modal';
    gameOverModal.innerHTML = `
        <div class="game-over-content">
            <h2>游戏结束</h2>
            <div class="winner-display">
                <span class="winner-icon">${winner === 'red' ? '🏆' : '🎖️'}</span>
                <span class="winner-text">${winner === 'red' ? '红方获胜！' : '黑方获胜！'}</span>
            </div>
            <div class="game-over-actions">
                <button class="btn btn-primary" onclick="restartGame()">再来一局</button>
                <button class="btn btn-secondary" onclick="closeGameOverModal()">关闭</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(gameOverModal);
}

/**
 * 关闭游戏结束弹窗
 */
function closeGameOverModal() {
    const modal = document.querySelector('.game-over-modal');
    if (modal) {
        modal.remove();
    }
}

/**
 * 播放护盾消失特效
 */
function playShieldBreakEffect(piece) {
    console.log('播放护盾消失特效');
    
    // 创建护盾破碎效果
    const breakEffect = document.createElement('div');
    breakEffect.className = 'shield-break-effect';
    breakEffect.innerHTML = '💥';
    
    // 设置位置
    const position = getCellPosition(piece.row, piece.col);
    breakEffect.style.position = 'absolute';
    breakEffect.style.left = position.x + 'px';
    breakEffect.style.top = position.y + 'px';
    breakEffect.style.fontSize = '40px';
    breakEffect.style.zIndex = '1000';
    breakEffect.style.animation = 'shield-break 0.5s ease-out forwards';
    
    // 添加到棋盘
    const boardElement = document.getElementById('chess-board');
    if (boardElement) {
        boardElement.appendChild(breakEffect);
        
        // 动画结束后移除
        setTimeout(() => {
            breakEffect.remove();
        }, 500);
    }
}

/**
 * 播放选中特效
 */
function playSelectEffect(piece) {
    console.log('播放选中特效');
    
    // 查找对应的棋子元素
    const pieceElement = document.querySelector(`[data-piece-id="${piece.id}"]`);
    if (pieceElement) {
        pieceElement.classList.add('piece-selected');
    }
}

/**
 * 清除选中特效
 */
function clearSelectEffect() {
    const selectedPieces = document.querySelectorAll('.piece-selected');
    selectedPieces.forEach(element => {
        element.classList.remove('piece-selected');
    });
}

/**
 * 显示可移动位置提示
 */
function showAvailableMoves(moves) {
    console.log('显示可移动位置');
    
    const boardElement = document.getElementById('chess-board');
    if (!boardElement) return;
    
    // 清除旧的提示
    clearAvailableMoves();
    
    // 添加新的提示
    moves.forEach(move => {
        const hint = document.createElement('div');
        hint.className = 'move-hint';
        
        const position = getCellPosition(move.row, move.col);
        hint.style.position = 'absolute';
        hint.style.left = (position.x - 10) + 'px';
        hint.style.top = (position.y - 10) + 'px';
        hint.style.width = '20px';
        hint.style.height = '20px';
        hint.style.borderRadius = '50%';
        hint.style.backgroundColor = 'rgba(0, 255, 0, 0.5)';
        hint.style.zIndex = '100';
        
        hint.addEventListener('click', () => {
            handleMoveClick(move.row, move.col);
        });
        
        boardElement.appendChild(hint);
    });
}

/**
 * 清除可移动位置提示
 */
function clearAvailableMoves() {
    const hints = document.querySelectorAll('.move-hint');
    hints.forEach(hint => hint.remove());
}

/**
 * 清除当前移动虚影
 */
function clearMoveGhost() {
    if (currentMoveGhost) {
        currentMoveGhost.remove();
        currentMoveGhost = null;
    }
}