/**
 * ヘッダーナビゲーション - 熱狂テーマ
 * 機能：
 * - スクロール時の背景変化（透明→白）
 * - スムーススクロール
 * - アクティブ状態の管理
 * - モバイルメニュー開閉
 * 場所：ページ最上部（固定）
 */

class HeaderNavigation {
    constructor() {
        this.header = document.getElementById('header');
        this.navLinks = document.querySelectorAll('.nav-links a');
        this.mobileMenuBtn = document.getElementById('mobile-menu-btn');
        this.navLinksContainer = document.getElementById('nav-links');
        this.overlay = document.getElementById('nav-overlay');
        
        // スクロール閾値
        this.scrollThreshold = 50;
    }

    /**
     * 初期化
     */
    init() {
        this.setupScrollEffect();
        this.setupSmoothScroll();
        this.setupActiveState();
        this.setupMobileMenu();
        
        console.log('HeaderNavigation: 初期化完了');
    }

    /**
     * スクロール時の背景変化
     */
    setupScrollEffect() {
        // 初期状態をチェック
        this.updateHeaderStyle();
        
        // スクロールイベント（パッシブリスナー）
        window.addEventListener('scroll', () => {
            this.updateHeaderStyle();
        }, { passive: true });
    }

    /**
     * ヘッダースタイルを更新
     */
    updateHeaderStyle() {
        if (!this.header) return;
        
        if (window.scrollY > this.scrollThreshold) {
            this.header.classList.add('scrolled');
        } else {
            this.header.classList.remove('scrolled');
        }
    }

    /**
     * スムーススクロールの設定
     */
    setupSmoothScroll() {
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                
                // #で始まるリンクのみ処理
                if (href && href.startsWith('#')) {
                    e.preventDefault();
                    const target = document.querySelector(href);
                    
                    if (target) {
                        const headerHeight = this.header ? this.header.offsetHeight : 0;
                        const targetPosition = target.offsetTop - headerHeight;
                        
                        window.scrollTo({
                            top: targetPosition,
                            behavior: 'smooth'
                        });
                        
                        // モバイルメニューを閉じる
                        this.closeMobileMenu();
                    }
                }
            });
        });
    }

    /**
     * アクティブ状態の管理
     */
    setupActiveState() {
        const sections = [];
        
        // セクション情報を収集
        this.navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                const section = document.querySelector(href);
                if (section) {
                    sections.push({ link, section });
                }
            }
        });
        
        // スクロールイベント
        window.addEventListener('scroll', () => {
            const scrollPosition = window.scrollY;
            const headerHeight = this.header ? this.header.offsetHeight : 0;
            
            sections.forEach(({ link, section }) => {
                const sectionTop = section.offsetTop - headerHeight - 100;
                const sectionBottom = sectionTop + section.offsetHeight;
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
                    // 全てのアクティブを解除
                    this.navLinks.forEach(l => l.classList.remove('active'));
                    // 現在のセクションをアクティブに
                    link.classList.add('active');
                }
            });
        }, { passive: true });
    }

    /**
     * モバイルメニューの設定
     */
    setupMobileMenu() {
        if (!this.mobileMenuBtn || !this.navLinksContainer) return;
        
        // メニューボタンクリック
        this.mobileMenuBtn.addEventListener('click', () => {
            this.toggleMobileMenu();
        });
        
        // オーバーレイクリックで閉じる
        if (this.overlay) {
            this.overlay.addEventListener('click', () => {
                this.closeMobileMenu();
            });
        }
        
        // ESCキーで閉じる
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeMobileMenu();
            }
        });
    }

    /**
     * モバイルメニュー開閉トグル
     */
    toggleMobileMenu() {
        const isOpen = this.navLinksContainer.classList.contains('active');
        
        if (isOpen) {
            this.closeMobileMenu();
        } else {
            this.openMobileMenu();
        }
    }

    /**
     * モバイルメニューを開く
     */
    openMobileMenu() {
        this.mobileMenuBtn.classList.add('active');
        this.navLinksContainer.classList.add('active');
        if (this.overlay) this.overlay.classList.add('active');
        
        // スクロール禁止
        document.body.style.overflow = 'hidden';
        
        // アクセシビリティ
        this.mobileMenuBtn.setAttribute('aria-label', 'メニューを閉じる');
    }

    /**
     * モバイルメニューを閉じる
     */
    closeMobileMenu() {
        this.mobileMenuBtn.classList.remove('active');
        this.navLinksContainer.classList.remove('active');
        if (this.overlay) this.overlay.classList.remove('active');
        
        // スクロール許可
        document.body.style.overflow = '';
        
        // アクセシビリティ
        this.mobileMenuBtn.setAttribute('aria-label', 'メニューを開く');
    }
}

// グローバルに登録
window.HeaderNavigation = HeaderNavigation;
