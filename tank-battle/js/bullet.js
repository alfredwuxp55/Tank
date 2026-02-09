/**
 * 子弹类
 */
class Bullet {
    constructor(x, y, direction, owner, isEnhanced = false) {
        this.x = x;
        this.y = y;
        this.width = 8;
        this.height = 8;
        this.direction = direction;
        this.owner = owner; // 'player1', 'player2', 'enemy'
        this.speed = isEnhanced ? 8 : 6;
        this.isEnhanced = isEnhanced; // 增强子弹可穿透钢墙
        this.active = true;
        this.damage = isEnhanced ? 2 : 1;
        
        // 根据方向调整位置（从坦克中心发射）
        this.x += 12;
        this.y += 12;
        
        // 记录已经击中的目标，防止同一子弹多次判定
        this.hitTargets = new Set();
    }
    
    update() {
        const dir = getDirectionVector(this.direction);
        this.x += dir.x * this.speed;
        this.y += dir.y * this.speed;
        
        // 检查是否超出地图边界
        const mapPixelWidth = CONSTANTS.MAP_WIDTH * CONSTANTS.TILE_SIZE;
        const mapPixelHeight = CONSTANTS.MAP_HEIGHT * CONSTANTS.TILE_SIZE;
        
        if (this.x < 0 || this.x > mapPixelWidth || 
            this.y < 0 || this.y > mapPixelHeight) {
            this.active = false;
            return 'out_of_bounds';
        }
        
        return null;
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
        ctx.fillStyle = this.isEnhanced ? '#ff6600' : '#ffff00';
        
        // 根据方向绘制子弹形状
        ctx.save();
        ctx.translate(this.x + this.width/2, this.y + this.height/2);
        ctx.rotate(this.direction * Math.PI / 2);
        
        // 绘制子弹（椭圆形状）
        ctx.beginPath();
        ctx.ellipse(0, 0, 4, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // 增强子弹添加光晕效果
        if (this.isEnhanced) {
            ctx.fillStyle = 'rgba(255, 100, 0, 0.5)';
            ctx.beginPath();
            ctx.ellipse(0, 0, 6, 8, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
    
    // 标记击中目标
    markHit(targetId) {
        this.hitTargets.add(targetId);
    }
    
    // 检查是否已击中过该目标
    hasHit(targetId) {
        return this.hitTargets.has(targetId);
    }
    
    destroy() {
        this.active = false;
    }
}

// 爆炸效果类
class Explosion {
    constructor(x, y, size = 'small') {
        this.x = x;
        this.y = y;
        this.size = size; // 'small', 'medium', 'large'
        this.frame = 0;
        this.maxFrames = size === 'large' ? 16 : (size === 'medium' ? 12 : 8);
        this.active = true;
        this.radius = size === 'large' ? 40 : (size === 'medium' ? 25 : 15);
    }
    
    update() {
        this.frame++;
        if (this.frame >= this.maxFrames) {
            this.active = false;
        }
    }
    
    render(ctx) {
        if (!this.active) return;
        
        const progress = this.frame / this.maxFrames;
        const currentRadius = this.radius * (1 - progress * 0.3);
        const alpha = 1 - progress;
        
        // 爆炸核心
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, currentRadius
        );
        gradient.addColorStop(0, `rgba(255, 255, 200, ${alpha})`);
        gradient.addColorStop(0.3, `rgba(255, 150, 0, ${alpha})`);
        gradient.addColorStop(0.7, `rgba(255, 50, 0, ${alpha * 0.7})`);
        gradient.addColorStop(1, `rgba(100, 0, 0, 0)`);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();
        
        // 爆炸粒子效果
        if (this.size !== 'small') {
            ctx.strokeStyle = `rgba(255, 200, 0, ${alpha})`;
            ctx.lineWidth = 2;
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2 + progress * Math.PI;
                const len = currentRadius * (0.5 + Math.sin(progress * Math.PI * 4) * 0.3);
                ctx.beginPath();
                ctx.moveTo(this.x, this.y);
                ctx.lineTo(
                    this.x + Math.cos(angle) * len,
                    this.y + Math.sin(angle) * len
                );
                ctx.stroke();
            }
        }
    }
}

// 砖块破坏效果
class BrickDebris {
    constructor(x, y, tileType) {
        this.x = x;
        this.y = y;
        this.tileType = tileType;
        this.particles = [];
        this.active = true;
        
        // 创建碎片粒子
        const colors = tileType === CONSTANTS.TILE_BRICK ? 
            ['#8B4513', '#A0522D', '#CD853F'] : 
            ['#808080', '#A9A9A9', '#696969'];
        
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x: x + randomInt(0, CONSTANTS.TILE_SIZE),
                y: y + randomInt(0, CONSTANTS.TILE_SIZE),
                vx: randomInt(-4, 4),
                vy: randomInt(-6, -2),
                size: randomInt(4, 10),
                color: randomChoice(colors),
                life: 30
            });
        }
    }
    
    update() {
        let hasActive = false;
        this.particles.forEach(p => {
            if (p.life > 0) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.3; // 重力
                p.life--;
                hasActive = true;
            }
        });
        this.active = hasActive;
    }
    
    render(ctx) {
        this.particles.forEach(p => {
            if (p.life > 0) {
                ctx.globalAlpha = p.life / 30;
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x, p.y, p.size, p.size);
            }
        });
        ctx.globalAlpha = 1;
    }
}
