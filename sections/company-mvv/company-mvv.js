/**
 * MVVセクションの動作制御（軽量版）
 * 機能：
 * - 基本的なスクロール監視のみ
 * 場所：メインビジュアルの直後
 */

class CompanyMVV {
    constructor() {
        this.section = document.querySelector('.mvv');
    }

    init() {
        // 軽量化のため、アニメーション処理は削除
        // 必要に応じて後から機能を追加可能
        console.log('CompanyMVV initialized (lightweight mode)');
    }
}

// エクスポート
window.CompanyMVV = CompanyMVV;
