export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  opacity: number;
  text?: string;
}

export class ParticleSystem {
  private particles: Particle[] = [];
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animationId: number | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Cannot get 2D context');
    this.ctx = ctx;
  }

  // 发射粒子
  emit(config: Partial<Particle> & { count?: number }) {
    const count = config.count || 1;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: config.x || 0,
        y: config.y || 0,
        vx: config.vx || (Math.random() - 0.5) * 2,
        vy: config.vy || -Math.random() * 2 - 1,
        life: 0,
        maxLife: config.maxLife || 100,
        size: config.size || 12,
        opacity: config.opacity || 1,
        text: config.text
      });
    }
  }

  // 更新粒子
  update() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      // 更新位置
      p.x += p.vx;
      p.y += p.vy;

      // 更新生命周期
      p.life++;

      // 计算透明度（淡出）
      const progress = p.life / p.maxLife;
      p.opacity = 1 - progress;

      // 移除死亡粒子
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  // 绘制粒子
  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const p of this.particles) {
      this.ctx.save();
      this.ctx.globalAlpha = p.opacity;
      this.ctx.font = `bold ${p.size}px Arial`;
      this.ctx.fillStyle = '#666';

      if (p.text) {
        this.ctx.fillText(p.text, p.x, p.y);
      } else {
        // 默认绘制圆形
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.restore();
    }
  }

  // 动画循环
  start() {
    const loop = () => {
      this.update();
      this.draw();
      this.animationId = requestAnimationFrame(loop);
    };
    loop();
  }

  // 停止动画
  stop() {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  // 清空所有粒子
  clear() {
    this.particles = [];
  }

  // 获取粒子数量
  getParticleCount(): number {
    return this.particles.length;
  }
}
