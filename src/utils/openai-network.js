async function fetchOpenAI(url, options) {
    try {
        // The Electron main process uses Chromium networking and the Windows proxy settings.
        const request = process.type === 'browser' ? require('electron').net.fetch.bind(require('electron').net) : fetch;
        return await request(url, options);
    } catch (error) {
        const reason = error.cause?.code || error.message;
        throw new Error('无法连接 ' + new URL(url).hostname + '（' + reason + '）。请检查网络、接口地址和系统代理。', { cause: error });
    }
}
module.exports = { fetchOpenAI };
