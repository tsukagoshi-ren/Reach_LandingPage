/**
 * 社内報セクションの動作制御
 * 機能：
 * - Notionから社内報データ取得
 * - PageURLからカバー画像を自動取得
 * - カード形式で表示
 * 場所：お知らせセクションの下
 */

class CompanyNewsletter {
    constructor() {
        this.container = document.getElementById('newsletter-container');
        this.loading = document.getElementById('newsletter-loading');
        this.databaseId = '2cc5cd8cf06f803faa66d81f93c3e04c'; // 要設定
        this.apiEndpoint = '/.netlify/functions/notion-proxy';
    }

    async init() {
        await this.loadNewsletters();
    }

    /**
     * 社内報データを読み込む
     */
    async loadNewsletters() {
        if (!this.container) return;

        // ローディング表示
        if (this.loading) {
            this.loading.style.display = 'block';
        }

        try {
            // データベースID未設定の場合はモックデータ
            if (this.databaseId === 'YOUR_NEWSLETTER_DATABASE_ID') {
                const mockData = this.getMockData();
                this.displayNewsletters(mockData);
            } else {
                // Notion APIから取得
                const data = await this.fetchFromNotion();
                const newsletters = this.parseData(data);
                this.displayNewsletters(newsletters);
            }
        } catch (error) {
            console.error('社内報の読み込みエラー:', error);
            this.container.innerHTML = '<p class="no-data">社内報の読み込みに失敗しました</p>';
        } finally {
            if (this.loading) {
                this.loading.style.display = 'none';
            }
        }
    }

    /**
     * Notionからデータ取得
     */
    async fetchFromNotion() {
        const response = await fetch(this.apiEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'query_newsletter',  // カバー画像取得用のアクション
                databaseId: this.databaseId,
                page_size: 6
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }

        return await response.json();
    }

    /**
     * データをパース（新しいプロパティ構成に対応）
     */
    parseData(data) {
        if (!data || !data.results) return [];

        return data.results.map(page => {
            const props = page.properties;
            return {
                id: page.id,
                title: this.getPropertyValue(props.Title || props.Name),
                date: this.getPropertyValue(props.Date),
                type: this.getPropertyValue(props.Type) || 'internal',
                pageUrl: this.getPropertyValue(props.PageURL),
                published: this.getPropertyValue(props.Published),
                coverImageUrl: page.coverImageUrl || null  // notion-proxyで追加される
            };
        });
    }

    /**
     * プロパティ値を取得
     */
    getPropertyValue(property) {
        if (!property) return null;

        switch (property.type) {
            case 'title':
            case 'rich_text':
                return property[property.type]?.[0]?.plain_text || '';
            case 'select':
                return property.select?.name || '';
            case 'date':
                return property.date?.start || null;
            case 'url':
                return property.url || '';
            case 'checkbox':
                return property.checkbox || false;
            default:
                return null;
        }
    }

    /**
     * 社内報を表示（シンプルなカード形式）
     */
    displayNewsletters(newsletters) {
        if (!this.container) return;

        if (newsletters.length === 0) {
            this.container.innerHTML = '<p class="no-data">社内報はありません</p>';
            return;
        }

        const html = newsletters.map(item => {
            const date = this.formatDate(item.date);
            const typeIcon = this.getTypeIcon(item.type);

            return `
                <a href="${item.pageUrl}" target="_blank" rel="noopener noreferrer" class="newsletter-card">
                    <div class="newsletter-image ${item.coverImageUrl ? 'has-image' : 'no-image'}">
                        ${item.coverImageUrl ?
                    `<img src="${item.coverImageUrl}" alt="${item.title}" loading="lazy">` :
                    ''
                }
                        <span class="newsletter-type">${typeIcon}</span>
                    </div>
                    <div class="newsletter-content">
                        <h3 class="newsletter-title">${item.title}</h3>
                        <span class="newsletter-date">${date}</span>
                    </div>
                </a>
            `;
        }).join('');

        this.container.innerHTML = html;
    }

    /**
     * タイプ別アイコンを取得
     */
    getTypeIcon(type) {
        const icons = {
            'internal': '📄',
            'external': '🔗',
            'shared': '👥',
            'archive': '📦'
        };
        return icons[type] || '📄';
    }

    /**
     * 日付フォーマット
     */
    formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}.${month}.${day}`;
    }

    /**
     * モックデータ（新しい構成）
     */
    getMockData() {
        return [
            {
                id: '1',
                title: '2024年新年号',
                date: '2024-01-01',
                type: 'internal',
                pageUrl: 'https://notion.so/sample1',
                coverImageUrl: null
            },
            {
                id: '2',
                title: '12月度 活動報告',
                date: '2023-12-25',
                type: 'external',
                pageUrl: 'https://notion.so/sample2',
                coverImageUrl: null
            },
            {
                id: '3',
                title: '新入社員紹介',
                date: '2023-12-15',
                type: 'internal',
                pageUrl: 'https://notion.so/sample3',
                coverImageUrl: null
            }
        ];
    }
}

// エクスポート
window.CompanyNewsletter = CompanyNewsletter;