const { Client } = require('@notionhq/client');

// Notion クライアントの初期化
const notion = new Client({
    auth: process.env.NOTION_API_KEY,
});

// CORS ヘッダー
const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
};

/**
 * NotionページURLからページIDを抽出
 */
function extractPageId(url) {
    if (!url) return null;

    // URLパターンのバリエーションに対応
    // https://www.notion.so/Page-Title-a1b2c3d4...
    // https://notion.so/workspace/Page-a1b2c3d4...
    const patterns = [
        /([a-f0-9]{32})$/i,  // 末尾の32文字
        /([a-f0-9]{8}-?[a-f0-9]{4}-?[a-f0-9]{4}-?[a-f0-9]{4}-?[a-f0-9]{12})$/i,  // UUID形式
        /([a-f0-9]{32})(?:\?|$)/i,  // クエリパラメータ前の32文字
    ];

    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match) {
            // ハイフンを除去して32文字のIDに統一
            return match[1].replace(/-/g, '');
        }
    }

    return null;
}

exports.handler = async (event, context) => {
    // プリフライトリクエストへの対応
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: '',
        };
    }

    // POSTメソッドのみ許可
    if (event.httpMethod !== 'POST') {
        return {
            statusCode: 405,
            headers,
            body: JSON.stringify({ error: 'Method not allowed' }),
        };
    }

    try {
        const body = JSON.parse(event.body);
        const { action, databaseId } = body;

        // 環境変数から許可されたデータベースIDを取得
        const allowedDatabases = process.env.ALLOWED_DATABASE_IDS?.split(',') || [];

        // セキュリティチェック：許可されたデータベースのみアクセス可能
        if (!allowedDatabases.includes(databaseId)) {
            return {
                statusCode: 403,
                headers,
                body: JSON.stringify({ error: 'Access denied to this database' }),
            };
        }

        let response;

        switch (action) {
            case 'query':
                // 通常のデータベースクエリ（お知らせ用）
                response = await notion.databases.query({
                    database_id: databaseId,
                    filter: {
                        property: 'Published',
                        checkbox: {
                            equals: true
                        }
                    },
                    sorts: [
                        {
                            property: 'Date',
                            direction: 'descending'
                        }
                    ],
                    page_size: body.page_size || 10,
                });

                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify({
                        results: response.results,
                        has_more: response.has_more,
                        next_cursor: response.next_cursor,
                    }),
                };

            case 'query_newsletter':
                // 社内報用のクエリ（カバー画像取得付き）
                response = await notion.databases.query({
                    database_id: databaseId,
                    filter: {
                        property: 'Published',
                        checkbox: {
                            equals: true
                        }
                    },
                    sorts: [
                        {
                            property: 'Date',
                            direction: 'descending'
                        }
                    ],
                    page_size: body.page_size || 6,
                });

                // 各ページのカバー画像を取得
                const resultsWithCovers = await Promise.all(
                    response.results.map(async (page) => {
                        let coverImageUrl = null;

                        try {
                            // PageURLプロパティからURLを取得
                            const pageUrl = page.properties.PageURL?.url || '';

                            if (pageUrl && pageUrl.includes('notion')) {
                                // URLからページIDを抽出
                                const pageId = extractPageId(pageUrl);

                                if (pageId) {
                                    try {
                                        // ページの詳細を取得
                                        const pageDetails = await notion.pages.retrieve({
                                            page_id: pageId
                                        });

                                        // カバー画像URL取得
                                        if (pageDetails.cover) {
                                            if (pageDetails.cover.type === 'external') {
                                                coverImageUrl = pageDetails.cover.external.url;
                                            } else if (pageDetails.cover.type === 'file') {
                                                coverImageUrl = pageDetails.cover.file.url;
                                            }
                                        }
                                    } catch (pageError) {
                                        console.log(`ページ ${pageId} のカバー画像取得エラー:`, pageError.message);
                                        // エラーの場合はカバー画像なしで続行
                                    }
                                }
                            }
                        } catch (error) {
                            console.log('カバー画像処理エラー:', error);
                        }

                        // カバー画像URLを含めてページデータを返す
                        return {
                            ...page,
                            coverImageUrl: coverImageUrl
                        };
                    })
                );

                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify({
                        results: resultsWithCovers,
                        has_more: response.has_more,
                        next_cursor: response.next_cursor,
                    }),
                };

            case 'get_page':
                // ページ詳細を取得
                const { pageId } = body;

                const page = await notion.pages.retrieve({
                    page_id: pageId
                });

                const blocks = await notion.blocks.children.list({
                    block_id: pageId,
                    page_size: 100
                });

                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify({
                        page: page,
                        blocks: blocks.results,
                    }),
                };

            default:
                return {
                    statusCode: 400,
                    headers,
                    body: JSON.stringify({ error: 'Invalid action' }),
                };
        }

    } catch (error) {
        console.error('Notion API Error:', error);

        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                error: 'Failed to fetch from Notion',
                message: error.message
            }),
        };
    }
};
