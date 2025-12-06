/**
 * 会社概要セクションの動作制御
 * 機能：
 * - 現在は静的コンテンツのみ
 * - 将来的にアニメーション追加可能
 * 場所：社内報セクションの下
 */

class AboutCompany {
    constructor() {
        this.section = document.querySelector('.about');
    }

    init() {
        // 現在は静的コンテンツのみ
        // 将来的にアニメーションなどを追加可能
    }
}

// エクスポート
window.AboutCompany = AboutCompany;
