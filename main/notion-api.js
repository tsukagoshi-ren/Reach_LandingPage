/**
 * Notion API 共通処理
 * お知らせと社内報で共有するAPI処理
 */

class NotionAPI {
    constructor() {
        this.endpoint = '/.netlify/functions/notion-proxy';
        this.cache = new Map();
        this.cacheTimeout = 5 * 60 * 1000; // 5分
    }

    /**
     * Notionからデータを取得
     * @param {string} databaseId - データベースID
     * @param {number} pageSize - 取得件数
     * @returns {Promise<Object>} - Notion APIレスポンス
     */
    async query(databaseId, pageSize = 10) {
        const cacheKey = `${databaseId}-${pageSize}`;

        // キャッシュチェック
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.cacheTimeout) {
                console.log('キャッシュからデータを返します');
                return cached.data;
            }
        }

        try {
            const response = await fetch(this.endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'query',
                    databaseId: databaseId,
                    page_size: pageSize,
                    sorts: [
                        {
                            property: 'Date',
                            direction: 'descending'
                        }
                    ],
                    filter: {
                        property: 'Published',
                        checkbox: {
                            equals: true
                        }
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();

            // キャッシュに保存
            this.cache.set(cacheKey, {
                data: data,
                timestamp: Date.now()
            });

            return data;
        } catch (error) {
            console.error('Notion API エラー:', error);
            throw error;
        }
    }

    /**
     * プロパティ値を取得するヘルパー
     * @param {Object} property - Notionプロパティ
     * @returns {any} - プロパティの値
     */
    static getPropertyValue(property) {
        if (!property) return null;

        switch (property.type) {
            case 'title':
                return property.title?.[0]?.plain_text || '';

            case 'rich_text':
                return property.rich_text?.[0]?.plain_text || '';

            case 'select':
                return property.select?.name || '';

            case 'multi_select':
                return property.multi_select?.map(item => item.name) || [];

            case 'date':
                return property.date?.start || null;

            case 'checkbox':
                return property.checkbox || false;

            case 'url':
                return property.url || '';

            case 'email':
                return property.email || '';

            case 'phone_number':
                return property.phone_number || '';

            case 'number':
                return property.number || null;

            case 'files':
                return property.files?.[0]?.file?.url || property.files?.[0]?.external?.url || '';

            default:
                console.warn(`Unknown property type: ${property.type}`);
                return null;
        }
    }

    /**
     * 日付をフォーマット
     * @param {string} dateString - ISO日付文字列
     * @param {string} format - フォーマット形式
     * @returns {string} - フォーマット済み日付
     */
    static formatDate(dateString, format = 'YYYY.MM.DD') {
        if (!dateString) return '';

        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        switch (format) {
            case 'YYYY.MM.DD':
                return `${year}.${month}.${day}`;
            case 'YYYY/MM/DD':
                return `${year}/${month}/${day}`;
            case 'YYYY年MM月DD日':
                return `${year}年${month}月${day}日`;
            case 'MM/DD':
                return `${month}/${day}`;
            default:
                return `${year}.${month}.${day}`;
        }
    }

    /**
     * キャッシュをクリア
     */
    clearCache() {
        this.cache.clear();
        console.log('キャッシュをクリアしました');
    }
}

// シングルトンインスタンスをエクスポート
window.notionAPI = new NotionAPI();
