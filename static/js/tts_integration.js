// static/js/tts_integration.js
class TTSIntegration {
    constructor() {
        this.iframe = null;
        this.isInitialized = false;
        this.isLoading = false;
    }

    // 初始化 TTS 组件
    init() {
        if (this.isInitialized || this.isLoading) return;

        this.isLoading = true;
        const container = document.getElementById('tts-container');
        if (!container) {
            console.error('TTS container not found');
            this.isLoading = false;
            return;
        }

        // 显示加载状态
        container.innerHTML = `
            <div class="text-center py-8">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                <p class="mt-4 text-gray-600">加载 TTS 监控面板...</p>
            </div>
        `;

        // 创建 iframe
        setTimeout(() => {
            this.iframe = document.createElement('iframe');
            this.iframe.src = '/tts-standalone';
            this.iframe.style.width = '100%';
            this.iframe.style.height = '800px';
            this.iframe.style.border = 'none';
            this.iframe.style.borderRadius = '0.5rem';

            this.iframe.onload = () => {
                this.isInitialized = true;
                this.isLoading = false;
                console.log('TTS iframe loaded successfully');
            };

            this.iframe.onerror = () => {
                container.innerHTML = `
                    <div class="text-center py-8 text-red-600">
                        <p>加载 TTS 面板失败</p>
                        <button onclick="window.ttsIntegration.retry()" 
                                class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                            重试
                        </button>
                    </div>
                `;
                this.isLoading = false;
            };

            container.innerHTML = '';
            container.appendChild(this.iframe);
        }, 1000);

        // 监听来自 TTS 的消息
        window.addEventListener('message', this.handleMessage.bind(this));
    }

    // 处理来自 TTS 的消息
    handleMessage(event) {
        const { type, data, source } = event.data;

        if (source !== 'tts-app') return;

        switch (type) {
            case 'TTS_READY':
                console.log('TTS component is ready');
                break;

            case 'NAVIGATE_BACK':
                if (window.app && window.app.navigateTo) {
                    window.app.navigateTo('dashboard');
                }
                break;

            case 'DATA_UPDATED':
                console.log('TTS data updated');
                break;

            case 'ERROR':
                console.error('TTS error:', data);
                break;
        }
    }

    // 重试加载
    retry() {
        this.isInitialized = false;
        this.init();
    }

    // 销毁 TTS 组件
    destroy() {
        if (this.iframe) {
            this.iframe.remove();
            this.iframe = null;
        }
        this.isInitialized = false;
        this.isLoading = false;

        const container = document.getElementById('tts-container');
        if (container) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p class="mt-4 text-gray-600">加载 TTS 监控面板...</p>
                </div>
            `;
        }

        window.removeEventListener('message', this.handleMessage.bind(this));
    }
}

// 创建全局实例
window.ttsIntegration = new TTSIntegration();