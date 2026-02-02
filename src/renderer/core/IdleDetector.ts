export class IdleDetector {
  private idleTime: number = 0;
  private lastActivityTime: number = Date.now();
  private idleThreshold: number;
  private checkInterval: number | null = null;
  private onIdleCallback?: () => void;
  private onActiveCallback?: () => void;
  private isIdle: boolean = false;

  constructor(idleThreshold: number = 30000) {
    // 默认30秒无操作视为空闲
    this.idleThreshold = idleThreshold;
    this.setupActivityListeners();
  }

  private setupActivityListeners() {
    // 监听用户活动
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];

    const resetIdle = () => {
      this.reset();
    };

    events.forEach(event => {
      document.addEventListener(event, resetIdle, { passive: true });
    });
  }

  // 重置空闲计时器
  reset() {
    this.lastActivityTime = Date.now();
    this.idleTime = 0;

    if (this.isIdle) {
      this.isIdle = false;
      this.onActiveCallback?.();
    }
  }

  // 开始检测
  start(onIdle: () => void, onActive: () => void) {
    this.onIdleCallback = onIdle;
    this.onActiveCallback = onActive;

    this.checkInterval = window.setInterval(() => {
      const now = Date.now();
      this.idleTime = now - this.lastActivityTime;

      if (this.idleTime >= this.idleThreshold && !this.isIdle) {
        this.isIdle = true;
        this.onIdleCallback?.();
      }
    }, 1000);
  }

  // 停止检测
  stop() {
    if (this.checkInterval !== null) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  // 获取当前空闲时间（毫秒）
  getIdleTime(): number {
    return this.idleTime;
  }

  // 是否处于空闲状态
  isUserIdle(): boolean {
    return this.isIdle;
  }
}
