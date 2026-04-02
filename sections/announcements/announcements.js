/**
 * お知らせセクションの動作制御
 * 機能：
 * - Notionからデータ取得
 * - リスト表示
 * - 社内報リンク処理
 * 場所：会社特徴の下
 */

class Announcements {
    constructor() {
        this.container = document.getElementById('announcements-list');
        this.databaseId = '2c95cd8cf06f809281a0dbaca37e1642';
        // this.databaseId = 'YOUR_ANNOUNCEMENTS_DATABASE_ID'; // ローカル確認用
        this.apiEndpoint = '/.netlify/functions/notion-proxy';
    }

    async init() {
        await this.loadAnnouncements();
    }

    /**
     * お知らせデータを読み込む
     */
    async loadAnnouncements() {
        if (!this.container) return;

        try {
            // データベースID未設定の場合はモックデータ
            if (this.databaseId === 'YOUR_ANNOUNCEMENTS_DATABASE_ID') {
                const mockData = this.getMockData();
                this.displayAnnouncements(mockData);
            } else {
                // Notion APIから取得
                const data = await this.fetchFromNotion();
                const announcements = this.parseData(data);
                this.displayAnnouncements(announcements);
            }
        } catch (error) {
            console.error('お知らせの読み込みエラー:', error);
            this.container.innerHTML = '<p class="no-data">お知らせの読み込みに失敗しました</p>';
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
                action: 'query',
                databaseId: this.databaseId,
                page_size: 10
            })
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }

        return await response.json();
    }

    /**
     * データをパース
     */
    parseData(data) {
        if (!data || !data.results) return [];

        return data.results.map(page => {
            const props = page.properties;
            const type = this.getPropertyValue(props.Type) || 'notice';
            return {
                id: page.id,
                title: this.getPropertyValue(props.Title || props.Name),
                date: this.getPropertyValue(props.Date),
                link: this.getPropertyValue(props.Link),
                type: type,
                isNewsletter: type === 'newsletter',
                isEvent: type === 'event',
                url: page.url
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
            case 'date':
                return property.date?.start || null;
            case 'url':
                return property.url || '';
            case 'select':
                return property.select?.name || '';
            default:
                return null;
        }
    }

    /**
     * Type別のバッジスタイルを取得
     */
    getTypeBadge(type) {
        const badges = {
            'newsletter': {
                text: '社内報',
                class: 'badge-newsletter',
                color: '#3b82f6'
            },
            'event': {
                text: 'イベント',
                class: 'badge-event',
                color: '#8b5cf6'
            },
            'notice': null // デフォルトはバッジなし
        };
        return badges[type] || null;
    }

    /**
     * お知らせを表示
     */
    displayAnnouncements(announcements) {
        if (!this.container) return;

        if (announcements.length === 0) {
            this.container.innerHTML = '<p class="no-data">お知らせはありません</p>';
            return;
        }

        const html = announcements.map(item => {
            const date = this.formatDate(item.date);
            const linkHtml = item.link
                ? `<a href="${item.link}" target="_blank" rel="noopener noreferrer" class="announcement-link">`
                : '<div class="announcement-item">';
            const closingTag = item.link ? '</a>' : '</div>';

            // Type別バッジを取得
            const typeBadge = this.getTypeBadge(item.type);
            const badgeHtml = typeBadge
                ? `<span class="badge ${typeBadge.class}" style="background-color: ${typeBadge.color}">${typeBadge.text}</span>`
                : '';

            return `
                ${linkHtml}
                    <span class="announcement-date">${date}</span>
                    <span class="announcement-title">
                        ${item.title}
                        ${item.link ? '<span class="link-icon">🔗</span>' : ''}
                        ${badgeHtml}
                    </span>
                ${closingTag}
            `;
        }).join('');

        this.container.innerHTML = html;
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
     * モックデータ
     */
    getMockData() {
        return [
            {
                id: '1',
                title: '新年会開催のお知らせ',
                date: '2024-01-20',
                link: null,
                type: 'event',
                isNewsletter: false,
                isEvent: true
            },
            {
                id: '2',
                title: '2024年1月度 社内報を公開しました',
                date: '2024-01-15',
                link: '#newsletter',
                type: 'newsletter',
                isNewsletter: true,
                isEvent: false
            },
            {
                id: '3',
                title: 'システムメンテナンスのお知らせ',
                date: '2024-01-10',
                link: null,
                type: 'notice',
                isNewsletter: false,
                isEvent: false
            },
            {
                id: '4',
                title: 'チームビルディング研修',
                date: '2024-01-05',
                link: null,
                type: 'event',
                isNewsletter: false,
                isEvent: true
            }
        ];
    }
}

// エクスポート
window.Announcements = Announcements;
