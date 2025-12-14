/**
 * メインビジュアル - 熱狂テーマ
 * 機能：
 * - 炎のパーティクル生成（動的）
 * - パフォーマンス最適化（スマホでは数を減らす）
 * - スクロール連動の透過効果（オプション）
 * 場所：ヘッダー直下のトップビジュアル
 */

class MainVisual {
    constructor() {
        this.hero = document.querySelector('.hero');
        this.particlesContainer = document.getElementById('particles');
        this.isInitialized = false;
        
        // パーティクル設定
        this.config = {
            // デスクトップ: 15個、スマホ: 8個
            particleCount: window.innerWidth <= 768 ? 8 : 15,
            minSize: 8,
            maxSize: 24,
            minDuration: 3,
            maxDuration: 6
        };
    }

    /**
     * 初期化
     */
    init() {
        if (this.isInitialized) return;
        
        this.createParticles();
        this.setupResizeHandler();
        
        // オプション: スクロール時の透過効果
        // this.setupScrollFade();
        
        this.isInitialized = true;
        console.log('MainVisual: 熱狂テーマを初期化しました');
    }

    /**
     * パーティクルを生成
     */
    createParticles() {
        if (!this.particlesContainer) return;

        // 既存のパーティクルをクリア
        this.particlesContainer.innerHTML = '';

        for (let i = 0; i < this.config.particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            
            // ランダムな位置とサイズ
            const left = Math.random() * 100;
            const size = this.config.minSize + Math.random() * (this.config.maxSize - this.config.minSize);
            const duration = this.config.minDuration + Math.random() * (this.config.maxDuration - this.config.minDuration);
            const delay = Math.random() * duration;
            
            particle.style.cssText = `
                left: ${left}%;
                width: ${size}px;
                height: ${size}px;
                animation-duration: ${duration}s;
                animation-delay: ${delay}s;
            `;
            
            this.particlesContainer.appendChild(particle);
        }
    }

    /**
     * リサイズ時にパーティクル数を調整
     */
    setupResizeHandler() {
        let resizeTimeout;
        
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                const newCount = window.innerWidth <= 768 ? 8 : 15;
                
                if (newCount !== this.config.particleCount) {
                    this.config.particleCount = newCount;
                    this.createParticles();
                }
            }, 250);
        });
    }

    /**
     * スクロール時の透過効果（オプション）
     * コメントアウトを解除して使用
     */
    setupScrollFade() {
        if (!this.hero) return;

        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            const heroHeight = this.hero.offsetHeight;
            const opacity = Math.max(0, 1 - (scrollY / heroHeight) * 1.5);
            
            this.hero.style.opacity = opacity;
        }, { passive: true });
    }

    /**
     * Visibility APIでパフォーマンス最適化
     * タブが非表示の時はアニメーションを停止
     */
    setupVisibilityHandler() {
        document.addEventListener('visibilitychange', () => {
            if (!this.particlesContainer) return;
            
            if (document.hidden) {
                this.particlesContainer.style.animationPlayState = 'paused';
            } else {
                this.particlesContainer.style.animationPlayState = 'running';
            }
        });
    }
}

// グローバルに登録
window.MainVisual = MainVisual;
