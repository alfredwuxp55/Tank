/**
 * 工具函数集合
 */

// 常量定义
const CONSTANTS = {
    TILE_SIZE: 32,           // 每个格子像素大小
    MAP_WIDTH: 26,           // 地图宽度（格子数）
    MAP_HEIGHT: 26,          // 地图高度（格子数）
    
    // 砖块类型
    TILE_EMPTY: 0,
    TILE_BRICK: 1,
    TILE_STEEL: 2,
    TILE_WATER: 3,
    TILE_GRASS: 4,
    TILE_ICE: 5,
    TILE_BASE: 9,
    
    // 方向
    DIR_UP: 0,
    DIR_RIGHT: 1,
    DIR_DOWN: 2,
    DIR_LEFT: 3,
    
    // 游戏状态
    STATE_MENU: 0,
    STATE_PLAYING: 1,
    STATE_PAUSED: 2,
    STATE_GAME_OVER: 3,
    STATE_VICTORY: 4,
    STATE_STAGE_CLEAR: 5,
    
    // 坦克类型
    TANK_PLAYER1: 1,
    TANK_PLAYER2: 2,
    TANK_ENEMY_BASIC: 3,
    TANK_ENEMY_FAST: 4,
    TANK_ENEMY_POWER: 5,
    TANK_ENEMY_ARMOR: 6,
};

// 按键状态
const KEY_STATE = {};

// 初始化键盘监听
function initInput() {
    document.addEventListener('keydown', (e) => {
        KEY_STATE[e.code] = true;
        // 防止页面滚动
        if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
            e.preventDefault();
        }
    });
    document.addEventListener('keyup', (e) => {
        KEY_STATE[e.code] = false;
    });
}

// 检测按键（直接读全局状态，兼容旧用法）
function isKeyPressed(code) {
    return !!KEY_STATE[code];
}

/**
 * 返回本帧按键快照（副本），用于状态处理中一致地读取输入。
 * Game 应基于此快照决策，并用 consumeKey/consumeKeys 标记已消费的键。
 */
function getKeysSnapshot() {
    return { ...KEY_STATE };
}

/**
 * 标记单个按键已消费（置为 false），避免重复触发。
 * 游戏逻辑不应直接写 KEY_STATE，仅通过此接口消费按键。
 */
function consumeKey(code) {
    KEY_STATE[code] = false;
}

/**
 * 批量标记按键已消费。
 */
function consumeKeys(codes) {
    for (let i = 0; i < codes.length; i++) {
        KEY_STATE[codes[i]] = false;
    }
}

// 矩形碰撞检测
function checkRectCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// 获取方向向量
function getDirectionVector(direction) {
    const vectors = [
        { x: 0, y: -1 },  // UP
        { x: 1, y: 0 },   // RIGHT
        { x: 0, y: 1 },   // DOWN
        { x: -1, y: 0 }   // LEFT
    ];
    return vectors[direction] || vectors[0];
}

// 角度转方向
function angleToDirection(angle) {
    const normalized = ((angle % 360) + 360) % 360;
    if (normalized >= 45 && normalized < 135) return CONSTANTS.DIR_RIGHT;
    if (normalized >= 135 && normalized < 225) return CONSTANTS.DIR_DOWN;
    if (normalized >= 225 && normalized < 315) return CONSTANTS.DIR_LEFT;
    return CONSTANTS.DIR_UP;
}

// 随机整数 [min, max]
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 从数组随机取一个
function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// 播放音效（简单实现）
function playSound(type) {
    // 预留音效接口
    // const audio = new Audio(`assets/sounds/${type}.mp3`);
    // audio.play().catch(() => {});
}

// 导出
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONSTANTS, initInput, isKeyPressed, getKeysSnapshot, consumeKey, consumeKeys,
                      checkRectCollision, getDirectionVector, randomInt, randomChoice, playSound };
}
