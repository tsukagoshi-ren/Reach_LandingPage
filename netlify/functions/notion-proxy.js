/**
 * Netlify Function: Notion APIプロキシ
 * パス: /netlify/functions/notion-proxy.js
 */

const { Client } = require('@notionhq/client');

// Netlify環境変数からNotionクライアントを初期化
const notion = new Client({
    auth: process.env.NOTION_API_KEY,
});

// CORS ヘッダー
const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Content-Type': 'application/json',
};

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
                // データベースクエリ
                response = await notion.databases.query({
                    database_id: databaseId,
                    filter: {
                        property: 'Status',
                        select: {
                            equals: 'Published'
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

                // 必要な情報のみを返す
                const sanitizedResults = response.results.map(page => ({
                    id: page.id,
                    properties: {
                        Title: page.properties.Title,
                        Date: page.properties.Date,
                        Category: page.properties.Category,
                        Excerpt: page.properties.Excerpt,
                        Tags: page.properties.Tags,
                        Featured: page.properties.Featured,
                    },
                    url: page.url,
                    created_time: page.created_time,
                    last_edited_time: page.last_edited_time,
                }));

                return {
                    statusCode: 200,
                    headers,
                    body: JSON.stringify({
                        results: sanitizedResults,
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
