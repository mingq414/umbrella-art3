export async function onRequest(context) {
    const req = context.request;
    
    if (req.method !== 'POST') {
        return new Response(JSON.stringify({ error: 'Method not allowed' }), {
            status: 405,
            headers: { 'Content-Type': 'application/json' }
        });
    }

    const { prompt } = await req.json();
    const apiKey = context.env.ARK_API_KEY;
    const modelId = "ep-m-20260425235927-t6nws";

    try {
        const response = await fetch("https://ark.cn-beijing.volces.com/api/v3/images/generations", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: modelId,
                prompt: prompt + ", circular design, umbrella surface pattern, traditional chinese style, high quality",
                size: "1024x1024",
                n: 1
            })
        });

        const data = await response.json();

        if (!data.data || !data.data[0]) {
            return new Response(JSON.stringify({ success: false, error: data.error?.message || "生成失败" }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const imageUrl = data.data[0].url;

        // 服务端下载图片转base64，避免CORS
        const imgResponse = await fetch(imageUrl);
        const arrayBuffer = await imgResponse.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        let binary = '';
        for (let i = 0; i < uint8Array.length; i++) {
            binary += String.fromCharCode(uint8Array[i]);
        }
        const base64 = btoa(binary);
        const contentType = imgResponse.headers.get('content-type') || 'image/png';

        return new Response(JSON.stringify({
            success: true,
            url: `data:${contentType};base64,${base64}`
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        return new Response(JSON.stringify({ success: false, error: "服务器内部错误: " + error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
