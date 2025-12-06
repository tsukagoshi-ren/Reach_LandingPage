/**
 * 採用情報セクションの動作制御
 * 機能：
 * - リンクボタンのインタラクション
 * - クリック追跡（オプション）
 * 場所：会社概要の下
 */

class RecruitmentLinks {
    constructor() {
        this.buttons = document.querySelectorAll('.recruitment-btn');
    }

    init() {
        this.setupClickTracking();
    }

    /**
     * クリック追跡（オプション）
     * Google Analyticsなどと連携可能
     */
    setupClickTracking() {
        this.buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                const siteName = button.querySelector('strong').textContent;
                
                // Google Analytics イベント送信（設定されている場合）
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'click', {
                        'event_category': 'recruitment',
                        'event_label': siteName
                    });
                }
                
                console.log(`採用リンククリック: ${siteName}`);
            });
        });
    }
}

// エクスポート
window.RecruitmentLinks = RecruitmentLinks;
