/**
 * フッターの動作制御
 * 機能：
 * - 年度の自動更新
 * 場所：ページ最下部
 */

class FooterInfo {
    constructor() {
        this.copyright = document.querySelector('.copyright');
    }

    init() {
        this.updateYear();
    }

    /**
     * 年度を自動更新
     */
    updateYear() {
        if (this.copyright) {
            const currentYear = new Date().getFullYear();
            this.copyright.innerHTML = `&copy; ${currentYear} 株式会社Reach. All rights reserved.`;
        }
    }
}

// エクスポート
window.FooterInfo = FooterInfo;
