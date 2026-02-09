/**
 * 马年新春中国象棋技能版 - 主入口
 * Main entry point for the Horse Year Chinese Chess game with skills
 */

// 当DOM加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', function() {
    console.log('马年新春中国象棋 - 游戏启动中...');
    
    // 初始化游戏
    try {
        initGame();
    } catch (error) {
        console.error('游戏初始化失败:', error);
        alert('游戏初始化失败，请刷新页面重试');
    }
});

/**
 * 初始化游戏
 */
function initGame() {
    console.log('初始化游戏组件...');

    // 初始化各个模块
    initBoard();
    initPieces();
    initRules();
    initSkills();
    initAI();
    initEffects();
    initUI();

    console.log('游戏初始化完成！');

    // 显示阵营选择界面
    showSideSelection();
}