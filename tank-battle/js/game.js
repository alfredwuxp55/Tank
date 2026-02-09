/**
 * 游戏主控制器
 */

// ---------- 状态转换（集中处理：输入 -> 下一状态，并消费按键） ----------
function processMenuInput(game, keys) {
    if (keys['ArrowUp'] || keys['KeyW']) {
        consumeKeys(['ArrowUp', 'KeyW']);
        game.menuSelection = Math.max(0, game.menuSelection - 1);
    }
    if (keys['ArrowDown'] || keys['KeyS']) {
        consumeKeys(['ArrowDown', 'KeyS']);
        game.menuSelection = Math.min(2, game.menuSelection + 1);
    }
    if (keys['Enter'] || keys['Space']) {
        consumeKeys(['Enter', 'Space']);
        switch (game.menuSelection) {
            case 0:
                game.enablePlayer2 = true;
                game.startGame(1);
                return CONSTANTS.STATE_PLAYING;
            case 1:
                game.enablePlayer2 = false;
                game.startGame(1);
                return CONSTANTS.STATE_PLAYING;
            case 2:
                break;
        }
    }
    return undefined;
}

function processPlayingInput(game, keys) {
    if (keys['Escape'] || keys['KeyP']) {
        consumeKeys(['Escape', 'KeyP']);
        return CONSTANTS.STATE_PAUSED;
    }
    return undefined;
}

function processPausedInput(game, keys) {
    if (keys['Escape'] || keys['KeyP']) {
        consumeKeys(['Escape', 'KeyP']);
        return CONSTANTS.STATE_PLAYING;
    }
    return undefined;
}

function processGameOverInput(game, keys) {
    if (keys['Enter'] || keys['Space']) {
        consumeKeys(['Enter', 'Space']);
        game.showMenu();
        return CONSTANTS.STATE_MENU;
    }
    return undefined;
}

function processVictoryInput(game, keys) {
    if (keys['Enter'] || keys['Space']) {
        consumeKeys(['Enter', 'Space']);
        game.showMenu();
        return CONSTANTS.STATE_MENU;
    }
    return undefined;
}

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // 设置画布大小
        this.canvas.width = CONSTANTS.MAP_WIDTH * CONSTANTS.TILE_SIZE;
        this.canvas.height = CONSTANTS.MAP_HEIGHT * CONSTANTS.TILE_SIZE + 64; // 底部UI区域
        
        this.state = CONSTANTS.STATE_MENU;
        this.currentLevel = 1;
        this.maxLevels = 5;
        
        // 游戏对象
        this.map = null;
        this.base = null;
        this.player1 = null;
        this.player2 = null;
        this.enemies = [];
        this.bullets = [];
        this.explosions = [];
        this.effects = [];
        
        // 敌人管理
        this.enemySpawnTimer = 0;
        this.enemySpawnQueue = [];
        this.maxEnemiesOnScreen = 4;
        this.enemiesKilled = 0;
        this.totalEnemies = 0;
        
        // 游戏循环
        this.lastTime = 0;
        this.running = false;
        
        // 玩家配置
        this.enablePlayer2 = true;
        
        // UI元素
        this.menuSelection = 0;
        this.pauseSelection = 0;
        
        // 过关画面
        this.stageClearTimer = 0;
        
        this.init();
    }
    
    init() {
        initInput();
        this.showMenu();
        requestAnimationFrame((t) => this.loop(t));
    }
    
    showMenu() {
        this.state = CONSTANTS.STATE_MENU;
        this.menuSelection = 0;
    }
    
    startGame(startLevel = 1) {
        this.currentLevel = startLevel;
        this.player1 = new PlayerTank(0, 0, 1);
        this.player1.lives = 3;
        this.player1.score = 0;
        
        if (this.enablePlayer2) {
            this.player2 = new PlayerTank(0, 0, 2);
            this.player2.lives = 3;
            this.player2.score = 0;
        }
        
        this.loadLevel(this.currentLevel);
        this.state = CONSTANTS.STATE_PLAYING;
    }
    
    loadLevel(level) {
        this.map = new GameMap();
        this.map.loadLevel(level);
        
        // 设置基地
        this.base = new Base(this.map.basePosition.x, this.map.basePosition.y);
        
        // 设置玩家位置并每关重置生命为3
        this.player1.lives = 3;
        this.player1.respawn(this.map.player1Spawn.x, this.map.player1Spawn.y);
        if (this.player2) {
            this.player2.lives = 3;
            this.player2.respawn(this.map.player2Spawn.x, this.map.player2Spawn.y);
        }
        
        // 重置敌人
        this.enemies = [];
        this.bullets = [];
        this.explosions = [];
        this.effects = [];
        
        // 设置敌人队列
        const config = ENEMY_CONFIGS[(level - 1) % ENEMY_CONFIGS.length];
        this.totalEnemies = config.total;
        this.enemiesKilled = 0;
        this.enemySpawnQueue = [];
        
        // 填充敌人生成队列
        for (let i = 0; i < config.types[0]; i++) this.enemySpawnQueue.push(CONSTANTS.TANK_ENEMY_BASIC);
        for (let i = 0; i < config.types[1]; i++) this.enemySpawnQueue.push(CONSTANTS.TANK_ENEMY_FAST);
        for (let i = 0; i < config.types[2]; i++) this.enemySpawnQueue.push(CONSTANTS.TANK_ENEMY_POWER);
        for (let i = 0; i < config.types[3]; i++) this.enemySpawnQueue.push(CONSTANTS.TANK_ENEMY_ARMOR);
        
        // 打乱队列
        this.enemySpawnQueue.sort(() => Math.random() - 0.5);
        
        this.enemySpawnTimer = 0;
    }
    
    loop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.update();
        this.render();
        
        requestAnimationFrame((t) => this.loop(t));
    }
    
    update() {
        const keys = getKeysSnapshot();
        switch (this.state) {
            case CONSTANTS.STATE_MENU: {
                const next = processMenuInput(this, keys);
                if (next !== undefined) this.state = next;
                break;
            }
            case CONSTANTS.STATE_PLAYING: {
                const next = processPlayingInput(this, keys);
                if (next !== undefined) {
                    this.state = next;
                    break;
                }
                this.updatePlayingLogic(keys);
                break;
            }
            case CONSTANTS.STATE_PAUSED: {
                const next = processPausedInput(this, keys);
                if (next !== undefined) this.state = next;
                break;
            }
            case CONSTANTS.STATE_STAGE_CLEAR:
                this.updateStageClear();
                break;
            case CONSTANTS.STATE_GAME_OVER: {
                const next = processGameOverInput(this, keys);
                if (next !== undefined) this.state = next;
                break;
            }
            case CONSTANTS.STATE_VICTORY: {
                const next = processVictoryInput(this, keys);
                if (next !== undefined) this.state = next;
                break;
            }
        }
    }

    updatePlayingLogic(keys) {
        // 玩家1控制 (WASD + 空格)
        if (this.player1.active) {
            if (keys['KeyW']) this.player1.move(CONSTANTS.DIR_UP, this.map, [...this.enemies, this.player2].filter(e => e));
            else if (keys['KeyS']) this.player1.move(CONSTANTS.DIR_DOWN, this.map, [...this.enemies, this.player2].filter(e => e));
            else if (keys['KeyA']) this.player1.move(CONSTANTS.DIR_LEFT, this.map, [...this.enemies, this.player2].filter(e => e));
            else if (keys['KeyD']) this.player1.move(CONSTANTS.DIR_RIGHT, this.map, [...this.enemies, this.player2].filter(e => e));

            if (keys['Space']) {
                consumeKey('Space');
                const bullet = this.player1.shoot();
                if (bullet) {
                    const player1Bullets = this.bullets.filter(b => b.owner === CONSTANTS.TANK_PLAYER1 && b.active).length;
                    if (player1Bullets < this.player1.maxBullets) {
                        this.bullets.push(bullet);
                    }
                }
            }
        } else if (this.player1.lives > 0) {
            this.player1.respawn(this.map.player1Spawn.x, this.map.player1Spawn.y);
        }

        // 玩家2控制 (方向键 + 回车)
        if (this.player2 && this.player2.active) {
            if (keys['ArrowUp']) this.player2.move(CONSTANTS.DIR_UP, this.map, [...this.enemies, this.player1]);
            else if (keys['ArrowDown']) this.player2.move(CONSTANTS.DIR_DOWN, this.map, [...this.enemies, this.player1]);
            else if (keys['ArrowLeft']) this.player2.move(CONSTANTS.DIR_LEFT, this.map, [...this.enemies, this.player1]);
            else if (keys['ArrowRight']) this.player2.move(CONSTANTS.DIR_RIGHT, this.map, [...this.enemies, this.player1]);

            if (keys['Enter'] || keys['NumpadEnter']) {
                consumeKeys(['Enter', 'NumpadEnter']);
                const bullet = this.player2.shoot();
                if (bullet) {
                    const player2Bullets = this.bullets.filter(b => b.owner === CONSTANTS.TANK_PLAYER2 && b.active).length;
                    if (player2Bullets < this.player2.maxBullets) {
                        this.bullets.push(bullet);
                    }
                }
            }
        } else if (this.player2 && this.player2.lives > 0) {
            this.player2.respawn(this.map.player2Spawn.x, this.map.player2Spawn.y);
        }

        // 更新坦克
        this.player1.update(this.map, this.bullets);
        if (this.player2) this.player2.update(this.map, this.bullets);

        // 生成敌人
        this.updateEnemySpawning();

        // 更新敌人
        const players = [this.player1, this.player2].filter(p => p && p.active);
        for (let enemy of this.enemies) {
            if (enemy.active) {
                const bullet = enemy.updateAI(this.map, players, this.base, this.bullets);
                if (bullet) {
                    const enemyBullets = this.bullets.filter(b => b.owner >= CONSTANTS.TANK_ENEMY_BASIC && b.active).length;
                    if (enemyBullets < 2) {
                        this.bullets.push(bullet);
                    }
                }
                enemy.update(this.map, this.bullets);
            }
        }

        // 更新子弹
        this.updateBullets();

        // 更新特效
        this.explosions = this.explosions.filter(e => e.active);
        for (let exp of this.explosions) exp.update();

        this.effects = this.effects.filter(e => e.active);
        for (let eff of this.effects) eff.update();

        // 检查游戏结束条件
        this.checkGameConditions();
    }
    
    updateEnemySpawning() {
        if (this.enemySpawnQueue.length === 0) return;
        
        const activeEnemies = this.enemies.filter(e => e.active).length;
        if (activeEnemies >= this.maxEnemiesOnScreen) return;
        
        this.enemySpawnTimer++;
        const config = ENEMY_CONFIGS[(this.currentLevel - 1) % ENEMY_CONFIGS.length];
        
        if (this.enemySpawnTimer >= config.spawnDelay) {
            this.enemySpawnTimer = 0;
            
            if (this.enemySpawnQueue.length > 0) {
                const enemyType = this.enemySpawnQueue.shift();
                const spawnPoint = randomChoice(this.map.enemySpawns);
                const enemy = new EnemyTank(spawnPoint.x, spawnPoint.y, enemyType);
                enemy.makeInvincible(60);
                this.enemies.push(enemy);
            }
        }
    }
    
    updateBullets() {
        this.bullets = this.bullets.filter(b => b.active);
        
        for (let bullet of this.bullets) {
            bullet.update();
            
            // 检查地图碰撞
            const mapHit = this.map.checkBulletCollision(bullet);
            if (mapHit.hit) {
                if (mapHit.type === 'base') {
                    this.base.destroy();
                    this.addExplosion(this.base.x + 32, this.base.y + 32, 'large');
                    bullet.active = false;
                } else if (mapHit.type === 'steel' && !mapHit.destroyed) {
                    // 子弹被钢墙弹开，播放音效
                    bullet.active = false;
                    this.addExplosion(bullet.x, bullet.y, 'small');
                } else {
                    bullet.active = false;
                    this.addExplosion(bullet.x, bullet.y, 'small');
                    
                    if (mapHit.destroyed) {
                        this.effects.push(new BrickDebris(
                            mapHit.x * CONSTANTS.TILE_SIZE,
                            mapHit.y * CONSTANTS.TILE_SIZE,
                            CONSTANTS.TILE_BRICK
                        ));
                    }
                }
                continue;
            }
            
            // 检查坦克碰撞
            this.checkBulletTankCollision(bullet);
        }
    }
    
    checkBulletTankCollision(bullet) {
        const bulletBounds = bullet.getBounds();
        const isEnemyBullet = bullet.owner >= CONSTANTS.TANK_ENEMY_BASIC;
        
        // 检查玩家坦克
        if (isEnemyBullet) {
            if (this.player1.active && !bullet.hasHit(this.player1.id)) {
                if (checkRectCollision(bulletBounds, this.player1.getBounds())) {
                    bullet.markHit(this.player1.id);
                    if (this.player1.takeDamage(bullet.damage)) {
                        this.addExplosion(this.player1.x + 16, this.player1.y + 16, 'medium');
                        this.player1.lives--;
                    } else {
                        this.addExplosion(bullet.x, bullet.y, 'small');
                    }
                    bullet.active = false;
                    return;
                }
            }
            
            if (this.player2 && this.player2.active && !bullet.hasHit(this.player2.id)) {
                if (checkRectCollision(bulletBounds, this.player2.getBounds())) {
                    bullet.markHit(this.player2.id);
                    if (this.player2.takeDamage(bullet.damage)) {
                        this.addExplosion(this.player2.x + 16, this.player2.y + 16, 'medium');
                        this.player2.lives--;
                    } else {
                        this.addExplosion(bullet.x, bullet.y, 'small');
                    }
                    bullet.active = false;
                    return;
                }
            }
        }
        
        // 检查敌人坦克
        if (!isEnemyBullet) {
            for (let enemy of this.enemies) {
                if (enemy.active && !bullet.hasHit(enemy.id)) {
                    if (checkRectCollision(bulletBounds, enemy.getBounds())) {
                        bullet.markHit(enemy.id);
                        if (enemy.takeDamage(bullet.damage)) {
                            this.addExplosion(enemy.x + 16, enemy.y + 16, 'medium');
                            this.enemiesKilled++;
                            
                            // 增加分数
                            if (bullet.owner === CONSTANTS.TANK_PLAYER1) {
                                this.player1.score += enemy.score;
                            } else if (bullet.owner === CONSTANTS.TANK_PLAYER2) {
                                this.player2.score += enemy.score;
                            }
                        } else {
                            this.addExplosion(bullet.x, bullet.y, 'small');
                        }
                        bullet.active = false;
                        return;
                    }
                }
            }
        }
    }
    
    addExplosion(x, y, size) {
        this.explosions.push(new Explosion(x, y, size));
    }
    
    checkGameConditions() {
        // 检查基地被毁
        if (this.base.destroyed) {
            this.state = CONSTANTS.STATE_GAME_OVER;
            return;
        }
        
        // 检查玩家全部死亡
        const p1Dead = !this.player1.active && this.player1.lives <= 0;
        const p2Dead = !this.player2 || (!this.player2.active && this.player2.lives <= 0);
        
        if (p1Dead && p2Dead) {
            this.state = CONSTANTS.STATE_GAME_OVER;
            return;
        }
        
        // 检查过关
        const allEnemiesDead = this.enemySpawnQueue.length === 0 && 
                               this.enemies.filter(e => e.active).length === 0;
        
        if (allEnemiesDead && this.enemiesKilled >= this.totalEnemies) {
            if (this.currentLevel >= this.maxLevels) {
                this.state = CONSTANTS.STATE_VICTORY;
            } else {
                this.state = CONSTANTS.STATE_STAGE_CLEAR;
                this.stageClearTimer = 180; // 3秒后进入下一关
            }
        }
    }
    
    updateStageClear() {
        this.stageClearTimer--;
        if (this.stageClearTimer <= 0) {
            this.currentLevel++;
            this.loadLevel(this.currentLevel);
            this.state = CONSTANTS.STATE_PLAYING;
        }
    }
    
    render() {
        // 清空画布
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        switch(this.state) {
            case CONSTANTS.STATE_MENU:
                this.renderMenu();
                break;
            case CONSTANTS.STATE_PLAYING:
            case CONSTANTS.STATE_PAUSED:
                this.renderGame();
                break;
            case CONSTANTS.STATE_STAGE_CLEAR:
                this.renderGame();
                this.renderStageClear();
                break;
            case CONSTANTS.STATE_GAME_OVER:
                this.renderGame();
                this.renderGameOver();
                break;
            case CONSTANTS.STATE_VICTORY:
                this.renderVictory();
                break;
        }
    }
    
    renderMenu() {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        
        // 标题
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('TANK BATTLE', cx, 120);
        
        // 副标题
        ctx.fillStyle = '#888';
        ctx.font = '20px Arial';
        ctx.fillText('双人经典坦克大战', cx, 160);
        
        // 菜单选项
        const options = ['双人游戏 (1P + 2P)', '单人游戏 (1P)', '游戏帮助'];
        
        ctx.font = '24px Arial';
        for (let i = 0; i < options.length; i++) {
            if (i === this.menuSelection) {
                ctx.fillStyle = '#FFD700';
                ctx.fillText('> ' + options[i] + ' <', cx, 280 + i * 50);
            } else {
                ctx.fillStyle = '#FFF';
                ctx.fillText(options[i], cx, 280 + i * 50);
            }
        }
        
        // 操作说明
        ctx.fillStyle = '#888';
        ctx.font = '16px Arial';
        ctx.fillText('玩家1: WASD移动, 空格射击', cx, 500);
        ctx.fillText('玩家2: 方向键移动, 回车射击', cx, 530);
        ctx.fillText('P/ESC: 暂停', cx, 560);
    }
    
    renderGame() {
        // 绘制地图
        this.map.render(this.ctx);
        
        // 绘制基地
        this.base.render(this.ctx);
        
        // 绘制坦克（除了草地下的）
        for (let enemy of this.enemies) {
            enemy.render(this.ctx);
        }
        if (this.player1.active) this.player1.render(this.ctx);
        if (this.player2 && this.player2.active) this.player2.render(this.ctx);
        
        // 绘制草地（半透明覆盖）
        this.renderGrassOverlay();
        
        // 绘制子弹
        for (let bullet of this.bullets) {
            bullet.render(this.ctx);
        }
        
        // 绘制特效
        for (let eff of this.effects) {
            eff.render(this.ctx);
        }
        
        // 绘制爆炸
        for (let exp of this.explosions) {
            exp.render(this.ctx);
        }
        
        // 绘制UI
        this.renderUI();
        
        // 暂停覆盖
        if (this.state === CONSTANTS.STATE_PAUSED) {
            this.renderPauseOverlay();
        }
    }
    
    renderGrassOverlay() {
        // 草地已经在map.render中绘制
    }
    
    renderUI() {
        const ctx = this.ctx;
        const uiY = CONSTANTS.MAP_HEIGHT * CONSTANTS.TILE_SIZE + 10;
        
        ctx.fillStyle = '#333';
        ctx.fillRect(0, CONSTANTS.MAP_HEIGHT * CONSTANTS.TILE_SIZE, this.canvas.width, 64);
        
        // 玩家1信息
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('1P', 20, uiY + 20);
        ctx.font = '14px Arial';
        ctx.fillText('生命: ' + this.player1.lives, 20, uiY + 40);
        ctx.fillText('分数: ' + this.player1.score, 20, uiY + 55);
        
        // 玩家2信息
        if (this.player2) {
            ctx.fillStyle = '#32CD32';
            ctx.font = 'bold 16px Arial';
            ctx.fillText('2P', 160, uiY + 20);
            ctx.font = '14px Arial';
            ctx.fillText('生命: ' + this.player2.lives, 160, uiY + 40);
            ctx.fillText('分数: ' + this.player2.score, 160, uiY + 55);
        }
        
        // 关卡信息
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`关卡 ${this.currentLevel}/${this.maxLevels}`, this.canvas.width / 2, uiY + 25);
        
        // 剩余敌人
        const remaining = this.enemySpawnQueue.length + this.enemies.filter(e => e.active).length;
        ctx.font = '14px Arial';
        ctx.fillText(`敌人: ${remaining}/${this.totalEnemies}`, this.canvas.width / 2, uiY + 45);
        
        // 说明
        ctx.textAlign = 'right';
        ctx.fillStyle = '#888';
        ctx.font = '12px Arial';
        ctx.fillText('P/ESC: 暂停', this.canvas.width - 20, uiY + 30);
    }
    
    renderPauseOverlay() {
        const ctx = this.ctx;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2);
        
        ctx.fillStyle = '#FFF';
        ctx.font = '20px Arial';
        ctx.fillText('按 P 或 ESC 继续', this.canvas.width / 2, this.canvas.height / 2 + 50);
    }
    
    renderStageClear() {
        const ctx = this.ctx;
        
        ctx.fillStyle = 'rgba(0, 100, 0, 0.8)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        ctx.fillStyle = '#0F0';
        ctx.font = 'bold 48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('STAGE CLEAR!', this.canvas.width / 2, this.canvas.height / 2);
    }
    
    renderGameOver() {
        const ctx = this.ctx;
        
        ctx.fillStyle = 'rgba(100, 0, 0, 0.8)';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        ctx.fillStyle = '#F00';
        ctx.font = 'bold 56px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 50);
        
        ctx.fillStyle = '#FFF';
        ctx.font = '20px Arial';
        ctx.fillText('基地被摧毁或玩家全部阵亡', this.canvas.width / 2, this.canvas.height / 2 + 20);
        
        // 显示最终分数
        ctx.font = '18px Arial';
        ctx.fillText(`1P 分数: ${this.player1.score}`, this.canvas.width / 2, this.canvas.height / 2 + 70);
        if (this.player2) {
            ctx.fillText(`2P 分数: ${this.player2.score}`, this.canvas.width / 2, this.canvas.height / 2 + 95);
            ctx.fillText(`总分: ${this.player1.score + this.player2.score}`, this.canvas.width / 2, this.canvas.height / 2 + 120);
        }
        
        ctx.font = '16px Arial';
        ctx.fillStyle = '#888';
        ctx.fillText('按回车返回主菜单', this.canvas.width / 2, this.canvas.height / 2 + 160);
    }
    
    renderVictory() {
        const ctx = this.ctx;
        
        // 渐变背景
        const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#001');
        gradient.addColorStop(1, '#004');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 56px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('VICTORY!', this.canvas.width / 2, 150);
        
        ctx.fillStyle = '#FFF';
        ctx.font = '24px Arial';
        ctx.fillText('恭喜通关全部5个关卡!', this.canvas.width / 2, 220);
        
        // 分数统计
        ctx.font = '20px Arial';
        ctx.fillStyle = '#FFD700';
        ctx.fillText('最终得分', this.canvas.width / 2, 300);
        
        ctx.fillStyle = '#FFF';
        ctx.font = '18px Arial';
        ctx.fillText(`玩家1: ${this.player1.score}`, this.canvas.width / 2, 340);
        if (this.player2) {
            ctx.fillText(`玩家2: ${this.player2.score}`, this.canvas.width / 2, 370);
            ctx.fillStyle = '#0F0';
            ctx.fillText(`总分: ${this.player1.score + this.player2.score}`, this.canvas.width / 2, 410);
        }
        
        ctx.fillStyle = '#888';
        ctx.font = '16px Arial';
        ctx.fillText('按回车返回主菜单', this.canvas.width / 2, 500);
    }
}

// 启动游戏
window.onload = () => {
    new Game();
};
