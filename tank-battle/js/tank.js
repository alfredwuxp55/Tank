/**
 * 坦克基类
 */
class Tank {
    constructor(x, y, type, direction = CONSTANTS.DIR_UP) {
        this.x = x;
        this.y = y;
        this.width = 32;
        this.height = 32;
        this.type = type;
        this.direction = direction;
        this.active = true;
        
        this.baseSpeed = 1;
        this.speed = this.baseSpeed;
        this.bulletSpeed = 6;
        this.maxBullets = 1;
        this.hp = 1;
        this.level = 1;
        
        this.invincible = false;
        this.invincibleTime = 0;
        
        this.shootCooldown = 0;
        this.shootCooldownMax = 15;
        
        this.animFrame = 0;
        this.trackOffset = 0;
        
        this.id = Math.random().toString(36).substr(2, 9);
    }
    
    update(map, bullets) {
        if (!this.active) return;
        
        if (this.invincible) {
            this.invincibleTime--;
            if (this.invincibleTime <= 0) {
                this.invincible = false;
            }
        }
        
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        }
        
        this.animFrame++;
        if (this.animFrame % 4 === 0) {
            this.trackOffset = (this.trackOffset + 1) % 2;
        }
    }
    
    move(direction, map, otherTanks) {
        if (!this.active) return false;
        
        this.direction = direction;
        
        const dir = getDirectionVector(direction);
        const newX = this.x + dir.x * this.speed;
        const newY = this.y + dir.y * this.speed;
        
        if (newX < 0 || newX > CONSTANTS.MAP_WIDTH * CONSTANTS.TILE_SIZE - this.width ||
            newY < 0 || newY > CONSTANTS.MAP_HEIGHT * CONSTANTS.TILE_SIZE - this.height) {
            return false;
        }
        
        if (this.checkMapCollision(newX, newY, map)) {
            return false;
        }
        
        if (otherTanks) {
            for (let tank of otherTanks) {
                if (tank !== this && tank.active && 
                    checkRectCollision(
                        { x: newX, y: newY, width: this.width, height: this.height },
                        tank.getBounds()
                    )) {
                    return false;
                }
            }
        }
        
        this.x = newX;
        this.y = newY;
        return true;
    }
    
    checkMapCollision(x, y, map) {
        const tileSize = CONSTANTS.TILE_SIZE;
        
        const corners = [
            { x: x, y: y },
            { x: x + this.width - 1, y: y },
            { x: x, y: y + this.height - 1 },
            { x: x + this.width - 1, y: y + this.height - 1 }
        ];
        
        for (let corner of corners) {
            const tileX = Math.floor(corner.x / tileSize);
            const tileY = Math.floor(corner.y / tileSize);
            const tile = map.getTile(tileX, tileY);
            
            if (tile === CONSTANTS.TILE_BRICK || 
                tile === CONSTANTS.TILE_STEEL ||
                tile === CONSTANTS.TILE_WATER ||
                tile === CONSTANTS.TILE_BASE) {
                return true;
            }
        }
        
        return false;
    }
    
    shoot() {
        if (!this.active || this.shootCooldown > 0) return null;
        
        this.shootCooldown = this.shootCooldownMax;
        
        const bulletX = this.x + (this.width - 8) / 2;
        const bulletY = this.y + (this.height - 8) / 2;
        
        return new Bullet(bulletX, bulletY, this.direction, this.type, this.level >= 3);
    }
    
    takeDamage(damage = 1) {
        if (!this.active || this.invincible) return false;
        
        this.hp -= damage;
        if (this.hp <= 0) {
            this.active = false;
            return true;
        }
        return false;
    }
    
    makeInvincible(frames = 180) {
        this.invincible = true;
        this.invincibleTime = frames;
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
    
    getCenter() {
        return {
            x: this.x + this.width / 2,
            y: this.y + this.height / 2
        };
    }
    
    render(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        if (this.invincible && Math.floor(this.animFrame / 4) % 2 === 0) {
            ctx.globalAlpha = 0.5;
        }
        
        this.drawTankBody(ctx);
        this.drawTankTurret(ctx);
        
        ctx.restore();
    }
    
    drawTankBody(ctx) {
        const colors = this.getTankColors();
        
        ctx.save();
        ctx.translate(this.x + 16, this.y + 16);
        ctx.rotate(this.direction * Math.PI / 2);
        
        ctx.fillStyle = colors.track;
        ctx.fillRect(-14, -15, 6, 30);
        ctx.fillRect(8, -15, 6, 30);
        
        ctx.fillStyle = colors.trackLine;
        for (let i = -14; i < 16; i += 4) {
            if ((i / 4 + this.trackOffset) % 2 === 0) {
                ctx.fillRect(-14, i, 6, 2);
                ctx.fillRect(8, i, 6, 2);
            }
        }
        
        ctx.fillStyle = colors.body;
        ctx.fillRect(-8, -12, 16, 24);
        
        ctx.strokeStyle = colors.detail;
        ctx.lineWidth = 2;
        ctx.strokeRect(-8, -12, 16, 24);
        
        ctx.restore();
    }
    
    drawTankTurret(ctx) {
        const colors = this.getTankColors();
        
        ctx.save();
        ctx.translate(this.x + 16, this.y + 16);
        ctx.rotate(this.direction * Math.PI / 2);
        
        ctx.fillStyle = colors.turret;
        ctx.fillRect(-6, -8, 12, 16);
        
        ctx.fillStyle = colors.barrel;
        ctx.fillRect(-2, -20, 4, 16);
        
        ctx.fillStyle = colors.muzzle;
        ctx.fillRect(-3, -22, 6, 3);
        
        ctx.restore();
    }
    
    getTankColors() {
        return {
            body: '#888888',
            turret: '#666666',
            barrel: '#444444',
            muzzle: '#333333',
            track: '#222222',
            trackLine: '#444444',
            detail: '#555555'
        };
    }
}

class PlayerTank extends Tank {
    constructor(x, y, playerNum) {
        super(x, y, playerNum === 1 ? CONSTANTS.TANK_PLAYER1 : CONSTANTS.TANK_PLAYER2);
        this.playerNum = playerNum;
        this.maxHp = 1;
        this.lives = 3;
        this.score = 0;
    }
    
    getTankColors() {
        if (this.playerNum === 1) {
            // 1P - 亮青色主题 (独特醒目)
            return {
                body: '#00CED1',      // 深青色
                turret: '#00FFFF',    // 青色
                barrel: '#008B8B',    // 深青
                muzzle: '#E0FFFF',    // 浅青色
                track: '#2F4F4F',     // 深石板灰
                trackLine: '#5F9EA0', // 海绿色
                detail: '#008B8B'
            };
        } else {
            // 2P - 亮粉色/紫色主题 (独特醒目，与敌人绿色完全不同)
            return {
                body: '#FF1493',      // 深粉色
                turret: '#FF69B4',    // 热粉色
                barrel: '#C71585',    // 中紫红
                muzzle: '#FFB6C1',    // 浅粉色
                track: '#4A0E2E',     // 深紫
                trackLine: '#DA70D6', // 兰花紫
                detail: '#C71585'
            };
        }
    }
    
    respawn(x, y) {
        this.x = x;
        this.y = y;
        this.active = true;
        this.hp = this.maxHp;
        this.direction = CONSTANTS.DIR_UP;
        this.makeInvincible(180);
    }
    
    upgrade() {
        if (this.level < 4) {
            this.level++;
            this.updateStats();
        }
    }
    
    updateStats() {
        switch(this.level) {
            case 1:
                this.speed = this.baseSpeed;
                this.maxBullets = 1;
                this.shootCooldownMax = 15;
                break;
            case 2:
                this.speed = this.baseSpeed + 0.5;
                this.maxBullets = 1;
                this.shootCooldownMax = 12;
                break;
            case 3:
                this.speed = this.baseSpeed + 0.5;
                this.maxBullets = 2;
                this.shootCooldownMax = 10;
                break;
            case 4:
                this.speed = this.baseSpeed + 1;
                this.maxBullets = 2;
                this.shootCooldownMax = 8;
                break;
        }
    }
    
    resetLevel() {
        this.level = 1;
        this.updateStats();
    }
}

class EnemyTank extends Tank {
    constructor(x, y, enemyType) {
        super(x, y, enemyType);
        this.enemyType = enemyType;
        this.aiTimer = 0;
        this.aiChangeInterval = randomInt(30, 90);
        this.moveTimer = 0;
        this.stuckTimer = 0;
        this.lastX = x;
        this.lastY = y;
        
        this.initStats();
    }
    
    initStats() {
        switch(this.enemyType) {
            case CONSTANTS.TANK_ENEMY_BASIC:
                this.hp = 1;
                this.speed = 0.75;
                this.score = 100;
                break;
            case CONSTANTS.TANK_ENEMY_FAST:
                this.hp = 1;
                this.speed = 1.5;
                this.score = 200;
                break;
            case CONSTANTS.TANK_ENEMY_POWER:
                this.hp = 1;
                this.speed = 0.75;
                this.shootCooldownMax = 8;
                this.score = 300;
                break;
            case CONSTANTS.TANK_ENEMY_ARMOR:
                this.hp = 4;
                this.speed = 0.5;
                this.score = 400;
                break;
        }
    }
    
    getTankColors() {
        const baseColors = {
            [CONSTANTS.TANK_ENEMY_BASIC]: {
                body: '#D2691E',
                turret: '#A0522D',
                barrel: '#8B4513',
                muzzle: '#654321'
            },
            [CONSTANTS.TANK_ENEMY_FAST]: {
                body: '#228B22',
                turret: '#006400',
                barrel: '#004d00',
                muzzle: '#003300'
            },
            [CONSTANTS.TANK_ENEMY_POWER]: {
                body: '#B8860B',
                turret: '#8B6914',
                barrel: '#6B530F',
                muzzle: '#4B3A0A'
            },
            [CONSTANTS.TANK_ENEMY_ARMOR]: {
                body: '#708090',
                turret: '#556B7D',
                barrel: '#3D4F5F',
                muzzle: '#2A3844'
            }
        };
        
        const colors = baseColors[this.enemyType] || baseColors[CONSTANTS.TANK_ENEMY_BASIC];
        return {
            ...colors,
            track: '#2F2F2F',
            trackLine: '#5F5F5F',
            detail: '#1F1F1F'
        };
    }
    
    updateAI(map, players, base, bullets) {
        this.aiTimer++;
        this.moveTimer++;
        
        if (Math.abs(this.x - this.lastX) < 0.1 && Math.abs(this.y - this.lastY) < 0.1) {
            this.stuckTimer++;
        } else {
            this.stuckTimer = 0;
        }
        
        if (this.aiTimer >= this.aiChangeInterval || this.stuckTimer > 30) {
            this.changeDirection(map, players, base);
            this.aiTimer = 0;
            this.stuckTimer = 0;
        }
        
        const moved = this.move(this.direction, map, []);
        if (!moved) {
            this.changeDirection(map, players, base);
        }
        
        if (this.canSeeTarget(map, players, base) && this.shootCooldown <= 0) {
            if (randomInt(1, 100) <= 30) {
                return this.shoot();
            }
        }
        
        this.lastX = this.x;
        this.lastY = this.y;
        return null;
    }
    
    changeDirection(map, players, base) {
        const directions = [0, 1, 2, 3];
        
        let targetDir = -1;
        const target = this.findNearestTarget(players, base);
        
        if (target && target.active) {
            const center = this.getCenter();
            const targetCenter = target.getCenter();
            const dx = targetCenter.x - center.x;
            const dy = targetCenter.y - center.y;
            
            if (Math.abs(dx) > Math.abs(dy)) {
                targetDir = dx > 0 ? CONSTANTS.DIR_RIGHT : CONSTANTS.DIR_LEFT;
            } else {
                targetDir = dy > 0 ? CONSTANTS.DIR_DOWN : CONSTANTS.DIR_UP;
            }
        }
        
        if (targetDir !== -1) {
            const dir = getDirectionVector(targetDir);
            const newX = this.x + dir.x * this.speed;
            const newY = this.y + dir.y * this.speed;
            if (!this.checkMapCollision(newX, newY, map)) {
                this.direction = targetDir;
                return;
            }
        }
        
        const availableDirs = directions.filter(d => {
            const dir = getDirectionVector(d);
            const newX = this.x + dir.x * this.speed;
            const newY = this.y + dir.y * this.speed;
            return !this.checkMapCollision(newX, newY, map);
        });
        
        if (availableDirs.length > 0) {
            this.direction = randomChoice(availableDirs);
        }
        
        this.aiChangeInterval = randomInt(30, 90);
    }
    
    findNearestTarget(players, base) {
        let nearest = null;
        let minDist = Infinity;
        
        for (let player of players) {
            if (player.active) {
                const dist = Math.hypot(player.x - this.x, player.y - this.y);
                if (dist < minDist) {
                    minDist = dist;
                    nearest = player;
                }
            }
        }
        
        if (!nearest && base && base.active) {
            nearest = base;
        }
        
        return nearest;
    }
    
    canSeeTarget(map, players, base) {
        const target = this.findNearestTarget(players, base);
        if (!target || !target.active) return false;
        
        const center = this.getCenter();
        const targetCenter = target.getCenter();
        
        const sameRow = Math.abs(center.y - targetCenter.y) < 16;
        const sameCol = Math.abs(center.x - targetCenter.x) < 16;
        
        if (!sameRow && !sameCol) return false;
        
        return true;
    }
}

class Base {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = CONSTANTS.TILE_SIZE * 2;
        this.height = CONSTANTS.TILE_SIZE * 2;
        this.active = true;
        this.destroyed = false;
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
    
    render(ctx) {
        if (this.destroyed) {
            ctx.fillStyle = '#333';
            ctx.fillRect(this.x, this.y, this.width, this.height);
            
            ctx.strokeStyle = '#666';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(this.x + 5, this.y + 5);
            ctx.lineTo(this.x + this.width - 5, this.y + this.height - 5);
            ctx.moveTo(this.x + this.width - 5, this.y + 5);
            ctx.lineTo(this.x + 5, this.y + this.height - 5);
            ctx.stroke();
            return;
        }
        
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(this.x + 4, this.y + 4, this.width - 8, this.height - 8);
        
        ctx.strokeStyle = '#B8860B';
        ctx.lineWidth = 2;
        
        const cx = this.x + this.width / 2;
        const cy = this.y + this.height / 2;
        
        ctx.beginPath();
        ctx.moveTo(cx, cy - 12);
        ctx.lineTo(cx + 8, cy + 4);
        ctx.lineTo(cx + 4, cy + 8);
        ctx.lineTo(cx, cy + 4);
        ctx.lineTo(cx - 4, cy + 8);
        ctx.lineTo(cx - 8, cy + 4);
        ctx.closePath();
        ctx.stroke();
        
        if (Math.floor(Date.now() / 500) % 2 === 0) {
            ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
            ctx.fillRect(this.x + 4, this.y + 4, this.width - 8, this.height - 8);
        }
    }
    
    destroy() {
        this.active = false;
        this.destroyed = true;
    }
}
