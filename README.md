# Strategic Xiangqi: Classic Tactics & Skills 🐴⚔️

一款融合中国象棋经典杀法与独特技能的象棋游戏，支持人机对战。

A Chinese Chess game infused with classic tactics and unique skills, supporting human vs AI battles.

---

## 🇨🇳 中文版 / Chinese Version

### 📸 截图

#### 游戏主界面
![游戏主界面](game1.png)

#### 游戏进行中
![游戏进行中](game2.png)

#### 对战界面
![对战界面](game3.png)

#### 技能选择
![技能选择](skill.png)

### 🎮 特色功能

#### 游戏特色
- **新年主题**：马年新春风格界面，充满节日气氛
- **技能系统**：12种独特的战略技能，增加游戏乐趣
- **AI对战**：智能AI对手，同样掌握各种技能
- **动态特效**：移动、吃子、技能释放均有精美动画
- **战略博弈**：每回合随机抽取技能，考验战略思维

#### 技能系统

游戏包含4大类12种技能：

**进攻类**
- **双车错**：两个车在同一行/列时，摧毁该行/列所有敌方棋子
- **车马冷着**：车和马同时移动，马可以跳过障碍
- **炮打隔山**：炮可以隔两个棋子攻击（增强射程）
- **马后炮**：马移动后，炮可以立即移动到马之前的位置

**防守类**
- **苦肉计**：牺牲一个棋子，本回合可移动两次
- **金蝉脱壳**：选择一个棋子，本回合免疫被吃
- **固若金汤**：选择一个棋子，永久+1防御（需两击才能吃）

**移动类**
- **神行太保**：选择一个棋子，本回合可移动两格
- **借尸还魂**：重新放置一个被吃的己方棋子（在原位置）
- **移花接木**：交换两个己方棋子的位置

**特殊类**
- **调虎离山**：强制敌方一个棋子移动到指定空位
- **围魏救赵**：敌方本回合无法移动帅/将

### 📦 安装运行

#### 方法一：直接打开
1. 下载或克隆本仓库
2. 用浏览器打开 `index.html` 文件

#### 方法二：本地服务器
```bash
# 使用Python启动本地服务器
python -m http.server 8000

# 然后在浏览器中访问
http://localhost:8000
```

### 📜 游戏规则

#### 基本规则
- 选择红方或黑方开始游戏
- 红方总是先手
- 两个士存在时，将帅有护盾
- 每回合可随机选择一个技能
- 技能仅当回合有效，用完即止
- 吃子后会有小马欢呼特效
- AI会使用技能对抗你

#### 胜利条件
- 将死对方帅/将
- 对方无子可走

### 🛠️ 技术栈
- **前端框架**：纯HTML/CSS/JavaScript
- **动画效果**：CSS3 Animations
- **游戏逻辑**：JavaScript ES6+

### 📁 项目结构
```
xiangqi/
├── index.html          # 主页面
├── css/
│   ├── board.css       # 棋盘样式
│   ├── effects.css     # 特效样式
│   └── styles.css      # 通用样式
└── js/
    ├── board.js        # 棋盘逻辑
    ├── pieces.js       # 棋子管理
    ├── rules.js        # 游戏规则
    ├── skills.js       # 技能系统
    ├── ai.js           # AI逻辑
    ├── effects.js      # 特效系统
    ├── game.js         # 游戏核心
    ├── ui.js           # 界面交互
    └── main.js         # 入口文件
```

### 🎯 游戏操作
- **点击棋子**：选择棋子
- **点击目标位置**：移动棋子
- **技能选择**：每回合开始时选择一个技能
- **重新开始**：点击重新开始按钮
- **悔棋**：点击悔棋按钮

### 🚀 未来计划
- [ ] 添加多人在线对战模式
- [ ] 增加更多技能
- [ ] 添加游戏回放功能
- [ ] 优化AI算法
- [ ] 支持移动端

### 📄 许可证
本项目仅供学习和娱乐使用。

### 🙏 致谢
- 感谢所有支持中国传统文化的朋友们
- 祝大家马年大吉，万事如意！

---

## 🇺🇸 English Version

### 📸 Screenshots

#### Main Game Interface
![Main Game Interface](game1.png)

#### Gameplay
![Gameplay](game2.png)

#### Battle Interface
![Battle Interface](game3.png)

#### Skill Selection
![Skill Selection](skill.png)

### 🎮 Features

#### Game Features
- **New Year Theme**: Horse Year Chinese New Year style interface, full of festive atmosphere
- **Skill System**: 12 unique strategic skills to enhance gameplay
- **AI Battle**: Intelligent AI opponent that also masters various skills
- **Dynamic Effects**: Beautiful animations for piece movement, captures, and skill releases
- **Strategic Gameplay**: Random skill selection each turn, testing strategic thinking

#### Skill System

The game includes 4 categories with 12 skills:

**Attack Skills**
- **Double Rook**: When two rooks are in the same row/column, destroy all enemy pieces in that row/column
- **Knight Cold**: Rook and knight move simultaneously, knight can jump over obstacles
- **Double Cannon**: Cannon can attack across two pieces (enhanced range)
- **Knight Cannon**: After knight moves, cannon can immediately move to knight's previous position

**Defense Skills**
- **Bitter Meat**: Sacrifice a piece to gain two moves this turn
- **Golden Cicada**: Choose a piece to be immune to capture this turn
- **Solid Fortress**: Choose a piece to gain permanent +1 defense (requires two hits to capture)

**Movement Skills**
- **Divine Travel**: Choose a piece to move two squares this turn
- **Borrow Body**: Respawn a captured piece at its original position
- **Graft Flower**: Swap positions of two of your pieces

**Special Skills**
- **Lure Tiger**: Force an enemy piece to move to a designated empty position
- **Surround Wei**: Enemy cannot move their King/General this turn

### 📦 Installation

#### Method 1: Direct Open
1. Download or clone this repository
2. Open `index.html` file with your browser

#### Method 2: Local Server
```bash
# Start local server with Python
python -m http.server 8000

# Then visit in browser
http://localhost:8000
```

### 📜 Game Rules

#### Basic Rules
- Choose Red or Black side to start the game
- Red always moves first
- When both advisors exist, King/General has a shield
- Choose a random skill each turn
- Skills are only valid for the current turn
- Horse celebration effect after capturing
- AI will use skills against you

#### Victory Conditions
- Checkmate opponent's King/General
- Opponent has no legal moves

### 🛠️ Tech Stack
- **Frontend**: Pure HTML/CSS/JavaScript
- **Animations**: CSS3 Animations
- **Game Logic**: JavaScript ES6+

### 📁 Project Structure
```
xiangqi/
├── index.html          # Main page
├── css/
│   ├── board.css       # Board styles
│   ├── effects.css     # Effect styles
│   └── styles.css      # Common styles
└── js/
    ├── board.js        # Board logic
    ├── pieces.js       # Piece management
    ├── rules.js        # Game rules
    ├── skills.js       # Skill system
    ├── ai.js           # AI logic
    ├── effects.js      # Effect system
    ├── game.js         # Game core
    ├── ui.js           # UI interaction
    └── main.js         # Entry point
```

### 🎯 Controls
- **Click piece**: Select piece
- **Click target**: Move piece
- **Skill selection**: Choose a skill at the start of each turn
- **Restart**: Click restart button
- **Undo**: Click undo button

### 🚀 Future Plans
- [ ] Add multiplayer online mode
- [ ] Add more skills
- [ ] Add game replay feature
- [ ] Optimize AI algorithm
- [ ] Support mobile devices

### 📄 License
This project is for learning and entertainment purposes only.

### 🙏 Acknowledgments
- Thanks to all friends who support traditional Chinese culture
- Happy Horse Year and best wishes to everyone!

---

**新年快乐！Happy New Year!** 🎊🐴🎆