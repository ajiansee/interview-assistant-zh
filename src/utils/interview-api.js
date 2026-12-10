const models = ['gpt-5.6-luna', 'gemini-4-neon', 'gemini-4-hydrogen', 'gemini-4-carbon', 'gpt-4.1-mini'];

function createAnswerClient(base, model, key) {
    if (!models.includes(model) || !key?.trim()) throw new Error('请选择模型并填写 API Key');
    const url = new URL(base);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
        throw new Error('请输入平台提供的 HTTPS API Base URL');
    }
    const path = url.pathname.replace(/\/+$/, '');
    url.pathname = path.endsWith('/chat/completions') ? path : (path || '/v1') + '/chat/completions';
    return async function answer(messages, onText, signal) {
        const request = ['https://api.openai.com', 'https://it-ai.fineres.com'].includes(url.origin) ? require('./openai-network').fetchOpenAI : fetch;
        const response = await request(url, {
            method: 'POST', redirect: 'error', signal,
            headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
            body: JSON.stringify({ model, messages, stream: true }),
        });
        if (!response.ok) throw new Error('回答接口 HTTP ' + response.status + '，请核对平台地址、模型权限和额度');
        if (/application\/json/i.test(response.headers.get('content-type') || '')) {
            const result = await response.json();
            const answer = result.choices?.[0]?.message?.content;
            if (typeof answer !== 'string' || !answer.trim()) throw new Error('回答接口没有返回文本');
            onText(answer);
            return answer;
        }
        const decoder = new TextDecoder();
        let buffer = '', answer = '';
        function line(value) {
            if (!value.startsWith('data:')) return;
            const data = value.slice(5).trim();
            if (!data || data === '[DONE]') return;
            const event = JSON.parse(data);
            if (event.error) throw new Error('回答平台返回流式错误');
            const token = event.choices?.[0]?.delta?.content;
            if (typeof token === 'string' && token) { answer += token; onText(answer); }
        }
        for await (const chunk of response.body) {
            buffer += decoder.decode(chunk, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop();
            for (const value of lines) line(value);
        }
        line(buffer + decoder.decode());
        if (!answer.trim()) throw new Error('没有收到答案，请确认平台支持 Chat Completions 接口');
        return answer;
    };
}

module.exports = { createAnswerClient };
