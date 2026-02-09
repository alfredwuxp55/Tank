/**
 * 地图/关卡系统
 */

// 5个关卡的地图数据
const LEVEL_DATA = [
    // 关卡1: 经典对称
    [
        "##########################",
        "#E......................P#",
        "#.B.B.B.B.B.B.B.B.B.B.B..#",
        "#........................#",
        "#..B...B...BB...B...B...#",
        "#..B...B...BB...B...B...#",
        "#......B........B........#",
        "#.B.B.B.B.B.B.B.B.B.B.B..#",
        "#......B...BB...B........#",
        "#...........BB...........#",
        "#..B.B.B.B.BH.B.B.B.B.B..#",
        "#...........BB...........#",
        "#........................#",
        "#..B...B...BB...B...B...#",
        "#..B...B...BB...B...B...#",
        "#......B........B........#",
        "#.B.B.B.B.B.B.B.B.B.B.B..#",
        "#......B...BB...B........#",
        "#...........BB...........#",
        "#..B.B.B.B.BH.B.B.B.B.B..#",
        "#...........BB...........#",
        "#........................#",
        "#.B.B.B.B.B.B.B.B.B.B.B..#",
        "#........................#",
        "##########################"
    ],
    
    // 关卡2: 河流迷宫
    [
        "##########################",
        "#E.......B.....B.......P#",
        "#..B.B...B.....B...B.B..#",
        "#..B.B...B.....B...B.B..#",
        "#..B.B...B.B.B.B...B.B..#",
        "#..B.B.............B.B..#",
        "#WW.WWW...BB...WW.WWW#",
        "#...W......BB......W...#",
        "#...W...B.BH.B.B...W...#",
        "#...W...B.BBB.B...W...#",
        "#...W......BB......W...#",
        "#WW.WWW...BB...WW.WWW#",
        "#..B.B.............B.B..#",
        "#..B.B...B.B.B.B...B.B..#",
        "#..B.B...B.....B...B.B..#",
        "#..B.B...B.....B...B.B..#",
        "#........B.....B........#",
        "#.B.B.B.B.B.B.B.B.B.B.B.#",
        "#...........BB...........#",
        "#..B.B.B.B.BH.B.B.B.B.B..#",
        "#...........BB...........#",
        "#........................#",
        "#.B.B.B.B.B.B.B.B.B.B.B..#",
        "#........................#",
        "##########################"
    ],
    
    // 关卡3: 钢铁堡垒
    [
        "##########################",
        "#E.B.B.B.B.B.B.B.B.B.B.P#",
        "#..##################..#",
        "#..#................#..#",
        "#B.#..B.B.B..B.B.B..#.B#",
        "#B.#..B.B.B..B.B.B..#.B#",
        "#..#................#..#",
        "#..#.B...BBBBBB...B.#..#",
        "#..#.B...B.H.B...B.#..#",
        "#..#.....BBBBBB.....#..#",
        "#..#................#..#",
        "#B.#..B.B.B..B.B.B..#.B#",
        "#B.#..B.B.B..B.B.B..#.B#",
        "#..#................#..#",
        "#..#.B...B.B.B.B...B.#..#",
        "#..#.B...B.H.B...B.#..#",
        "#..#.....B.B.B.....#..#",
        "#B.#................#.B#",
        "#B.#..B.B.B..B.B.B..#.B#",
        "#..#..B.B.B..B.B.B..#..#",
        "#..#................#..#",
        "#..##################..#",
        "#.B.B.B.B.B.B.B.B.B.B.B.#",
        "#........................#",
        "##########################"
    ],
    
    // 关卡4: 丛林伏击
    [
        "##########################",
        "#E......................P#",
        "#G.G.G.G.G.G.G.G.G.G.G.G#",
        "#........................#",
        "#G...B...G..G...B...G..#",
        "#G...B...G..G...B...G..#",
        "#G...B...G..G...B...G..#",
        "#G...B...G..G...B...G..#",
        "#G...B...G..G...B...G..#",
        "#......B...GHG...B.......#",
        "#G...B...G..G...B...G..#",
        "#G...B...G..G...B...G..#",
        "#G...B...G..G...B...G..#",
        "#G...B...G..G...B...G..#",
        "#G...B...G..G...B...G..#",
        "#......B...G.G...B.......#",
        "#G...B...G..G...B...G..#",
        "#G...B...G..G...B...G..#",
        "#G...B...G.GG...B...G..#",
        "#......B...GHG...B.......#",
        "#........................#",
        "#G.G.G.G.G.G.G.G.G.G.G.G#",
        "#........................#",
        "#G.G.G.G.G.G.G.G.G.G.G.G#",
        "##########################"
    ],
    
    // 关卡5: 终极挑战
    [
        "##########################",
        "#E.B.B...G.....G...B.B.P#",
        "#..###...G.B.B.G...###..#",
        "#..#..........B..........#",
        "#B.#..B.B.B.B.B.B.B..#.B#",
        "#B.#..################..#.B#",
        "#..#......W..W......#..#",
        "#..#..B..W....W..B..#..#",
        "#.....B..W.H.W..B.....#",
        "#..#..B..W....W..B..#..#",
        "#..#......W..W......#..#",
        "#B.#..################..#.B#",
        "#B.#..B.B.B.B.B.B.B.B..#.B#",
        "#..#..........B..........#",
        "#..###...G.B.B.G...###..#",
        "#..#G....G.....G....G#..#",
        "#B.#G...B.B.B.B.B...G#.B#",
        "#B.#G...B.HH.B...G#.B#",
        "#..#G...B.B.B.B.B...G#..#",
        "#..#G....G.....G....G#..#",
        "#..###...G.B.B.G...###..#",
        "#........................#",
        "#.B.B.B.B.B.B.B.B.B.B.B.#",
        "#........................#",
        "##########################"
    ]
];

// 敌人配置 [basic, fast, power, armor] 每关的敌人数量和类型
const ENEMY_CONFIGS = [
    { total: 10, types: [10, 0, 0, 0], spawnDelay: 120 },   // 关卡1: 只有基础坦克
    { total: 15, types: [8, 5, 2, 0], spawnDelay: 100 },   // 关卡2: 加入快速坦克
    { total: 20, types: [8, 6, 4, 2], spawnDelay: 90 },    // 关卡3: 加入装甲坦克
    { total: 25, types: [6, 8, 6, 5], spawnDelay: 80 },    // 关卡4: 更多装甲
    { total: 30, types: [5, 8, 8, 9], spawnDelay: 70 }     // 关卡5: 大量强敌
];

class GameMap {
    constructor() {
        this.width = CONSTANTS.MAP_WIDTH;
        this.height = CONSTANTS.MAP_HEIGHT;
        this.tiles = [];
        this.bricks = []; // 可破坏的砖块列表
        this.player1Spawn = null;
        this.player2Spawn = null;
        this.basePosition = null;
        this.enemySpawns = [];
    }
    
    loadLevel(levelNum) {
        const levelIndex = (levelNum - 1) % LEVEL_DATA.length;
        const levelData = LEVEL_DATA[levelIndex];
        
        this.tiles = [];
        this.bricks = [];
        this.enemySpawns = [];
        
        for (let y = 0; y < this.height; y++) {
            this.tiles[y] = [];
            const row = levelData[y] || '';
            
            for (let x = 0; x < this.width; x++) {
                const char = row[x] || '.';
                let tileType = CONSTANTS.TILE_EMPTY;
                
                switch(char) {
                    case '#':
                        tileType = CONSTANTS.TILE_STEEL;
                        break;
                    case 'B':
                        tileType = CONSTANTS.TILE_BRICK;
                        this.bricks.push({x, y, hp: 1});
                        break;
                    case 'W':
                        tileType = CONSTANTS.TILE_WATER;
                        break;
                    case 'G':
                        tileType = CONSTANTS.TILE_GRASS;
                        break;
                    case 'E':
                        this.player1Spawn = { x: x * CONSTANTS.TILE_SIZE, y: y * CONSTANTS.TILE_SIZE };
                        break;
                    case 'P':
                        this.player2Spawn = { x: x * CONSTANTS.TILE_SIZE, y: y * CONSTANTS.TILE_SIZE };
                        break;
                    case 'H':
                        tileType = CONSTANTS.TILE_BASE;
                        this.basePosition = { 
                            x: x * CONSTANTS.TILE_SIZE, 
                            y: y * CONSTANTS.TILE_SIZE 
                        };
                        break;
                }
                
                this.tiles[y][x] = tileType;
            }
        }
        
        // 设置默认出生点
        if (!this.player1Spawn) {
            this.player1Spawn = { x: 4 * CONSTANTS.TILE_SIZE, y: 12 * CONSTANTS.TILE_SIZE };
        }
        if (!this.player2Spawn) {
            this.player2Spawn = { x: 20 * CONSTANTS.TILE_SIZE, y: 12 * CONSTANTS.TILE_SIZE };
        }
        if (!this.basePosition) {
            this.basePosition = { x: 12 * CONSTANTS.TILE_SIZE, y: 20 * CONSTANTS.TILE_SIZE };
        }
        
        // 设置敌人出生点（地图顶部）
        this.enemySpawns = [
            { x: 2 * CONSTANTS.TILE_SIZE, y: 1 * CONSTANTS.TILE_SIZE },
            { x: 12 * CONSTANTS.TILE_SIZE, y: 1 * CONSTANTS.TILE_SIZE },
            { x: 22 * CONSTANTS.TILE_SIZE, y: 1 * CONSTANTS.TILE_SIZE }
        ];
        
        return this;
    }
    
    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return CONSTANTS.TILE_STEEL; // 边界视为钢墙
        }
        return this.tiles[y][x];
    }
    
    setTile(x, y, type) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.tiles[y][x] = type;
        }
    }
    
    // 破坏砖块
    destroyBrick(x, y, power = 1) {
        const tile = this.getTile(x, y);
        if (tile === CONSTANTS.TILE_BRICK) {
            this.setTile(x, y, CONSTANTS.TILE_EMPTY);
            
            // 移除砖块记录
            const idx = this.bricks.findIndex(b => b.x === x && b.y === y);
            if (idx !== -1) {
                this.bricks.splice(idx, 1);
            }
            return true;
        } else if (tile === CONSTANTS.TILE_STEEL && power >= 2) {
            // 增强子弹可以破坏钢墙
            this.setTile(x, y, CONSTANTS.TILE_EMPTY);
            return true;
        }
        return false;
    }
    
    // 检查子弹碰撞
    checkBulletCollision(bullet) {
        const bounds = bullet.getBounds();
        const centerX = bounds.x + bounds.width / 2;
        const centerY = bounds.y + bounds.height / 2;
        
        const tileX = Math.floor(centerX / CONSTANTS.TILE_SIZE);
        const tileY = Math.floor(centerY / CONSTANTS.TILE_SIZE);
        
        if (tileX < 0 || tileX >= this.width || tileY < 0 || tileY >= this.height) {
            return { hit: true, type: 'boundary', x: tileX, y: tileY };
        }
        
        const tile = this.getTile(tileX, tileY);
        
        if (tile === CONSTANTS.TILE_BRICK) {
            const destroyed = this.destroyBrick(tileX, tileY, bullet.damage);
            return { hit: true, type: 'brick', x: tileX, y: tileY, destroyed };
        }
        
        if (tile === CONSTANTS.TILE_STEEL) {
            if (bullet.isEnhanced) {
                this.destroyBrick(tileX, tileY, 2);
                return { hit: true, type: 'steel', x: tileX, y: tileY, destroyed: true };
            }
            return { hit: true, type: 'steel', x: tileX, y: tileY, destroyed: false };
        }
        
        if (tile === CONSTANTS.TILE_BASE) {
            return { hit: true, type: 'base', x: tileX, y: tileY };
        }
        
        return { hit: false };
    }
    
    render(ctx) {
        const tileSize = CONSTANTS.TILE_SIZE;
        
        // 先绘制底层（空地、砖墙、钢墙、水）
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const tile = this.tiles[y][x];
                const px = x * tileSize;
                const py = y * tileSize;
                
                switch(tile) {
                    case CONSTANTS.TILE_BRICK:
                        this.drawBrick(ctx, px, py, tileSize);
                        break;
                    case CONSTANTS.TILE_STEEL:
                        this.drawSteel(ctx, px, py, tileSize);
                        break;
                    case CONSTANTS.TILE_WATER:
                        this.drawWater(ctx, px, py, tileSize);
                        break;
                    case CONSTANTS.TILE_BASE:
                        // 老家由Base类绘制
                        break;
                }
            }
        }
        
        // 最后绘制草地（透明覆盖层）
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const tile = this.tiles[y][x];
                if (tile === CONSTANTS.TILE_GRASS) {
                    this.drawGrass(ctx, x * tileSize, y * tileSize, tileSize);
                }
            }
        }
    }
    
    drawBrick(ctx, x, y, size) {
        // 砖块底色
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x, y, size, size);
        
        // 砖块纹理
        ctx.strokeStyle = '#A0522D';
        ctx.lineWidth = 1;
        
        // 横线
        ctx.beginPath();
        ctx.moveTo(x, y + size/2);
        ctx.lineTo(x + size, y + size/2);
        ctx.stroke();
        
        // 竖线（交错）
        ctx.beginPath();
        ctx.moveTo(x + size/2, y);
        ctx.lineTo(x + size/2, y + size/2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x + size/4, y + size/2);
        ctx.lineTo(x + size/4, y + size);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x + size*0.75, y + size/2);
        ctx.lineTo(x + size*0.75, y + size);
        ctx.stroke();
        
        // 边框
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, size, size);
    }
    
    drawSteel(ctx, x, y, size) {
        // 钢墙渐变
        const gradient = ctx.createLinearGradient(x, y, x + size, y + size);
        gradient.addColorStop(0, '#C0C0C0');
        gradient.addColorStop(0.5, '#808080');
        gradient.addColorStop(1, '#404040');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
        
        // 金属光泽
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillRect(x + 2, y + 2, size/2, size/2);
        
        // 边框
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, size, size);
    }
    
    drawWater(ctx, x, y, size) {
        // 水底色
        ctx.fillStyle = '#4169E1';
        ctx.fillRect(x, y, size, size);
        
        // 水波纹效果
        const time = Date.now() / 500;
        ctx.fillStyle = 'rgba(100, 149, 237, 0.6)';
        
        for (let i = 0; i < 3; i++) {
            const offset = (time + i * 0.5) % 1;
            const waveY = y + offset * size;
            ctx.beginPath();
            ctx.ellipse(x + size/2, waveY, size/3, 3, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    drawGrass(ctx, x, y, size) {
        // 草地半透明覆盖
        ctx.fillStyle = 'rgba(34, 139, 34, 0.5)';
        ctx.fillRect(x, y, size, size);
        
        // 草的纹理
        ctx.strokeStyle = 'rgba(0, 100, 0, 0.6)';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < 5; i++) {
            const gx = x + Math.random() * size;
            const gy = y + Math.random() * size;
            ctx.beginPath();
            ctx.moveTo(gx, gy + 8);
            ctx.lineTo(gx + 3, gy);
            ctx.lineTo(gx + 6, gy + 8);
            ctx.stroke();
        }
    }
}
