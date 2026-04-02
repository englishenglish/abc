// static/js/market_integration.js
class MarketIntegration {
    constructor() {
        this.iframe = null;
        this.isInitialized = false;
        this.isLoading = false;
        this.marketData = null;
    }

    // 初始化市场组件
    init() {
        if (this.isInitialized || this.isLoading) return;

        this.isLoading = true;
        const container = document.getElementById('market-container');
        if (!container) {
            console.error('Market container not found');
            this.isLoading = false;
            return;
        }

        // 显示加载状态
        container.innerHTML = `
            <div class="text-center py-8">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                <p class="mt-4 text-gray-600">加载行业动态信息...</p>
            </div>
        `;

        // 创建 iframe
        setTimeout(() => {
            this.iframe = document.createElement('iframe');
            this.iframe.src = '/market-standalone';
            this.iframe.style.width = '100%';
            this.iframe.style.height = '800px';
            this.iframe.style.border = 'none';
            this.iframe.style.borderRadius = '0.5rem';

            this.iframe.onload = () => {
                this.isInitialized = true;
                this.isLoading = false;
                console.log('Market iframe loaded successfully');

                // 发送初始化消息
                this.sendMessage({
                    type: 'MARKET_INIT',
                    data: {
                        parentUrl: window.location.href
                    }
                });
            };

            this.iframe.onerror = () => {
                container.innerHTML = `
                    <div class="text-center py-8 text-red-600">
                        <p>加载行业动态面板失败</p>
                        <button onclick="window.marketIntegration.retry()" 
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

        // 监听来自市场组件的消息
        window.addEventListener('message', this.handleMessage.bind(this));
    }

    // 处理来自市场组件的消息
    handleMessage(event) {
        const { type, data, source } = event.data;

        // 验证消息来源
        if (!this.isValidSource(event.origin)) return;

        console.log('Received message from market:', type, data);

        switch (type) {
            case 'MARKET_READY':
                console.log('Market component is ready');
                break;

            case 'NAVIGATE_BACK':
                if (window.app && window.app.navigateTo) {
                    window.app.navigateTo('dashboard');
                }
                break;

            case 'DATA_UPDATED':
                console.log('Market data updated');
                this.handleDataUpdate(data);
                break;

            case 'UPLOAD_COMPLETED':
                this.handleUploadCompleted(data);
                break;

            case 'ERROR':
                console.error('Market error:', data);
                this.showError(data.message || '发生未知错误');
                break;

            case 'MARKET_STATS':
                this.handleStatsUpdate(data);
                break;
        }
    }

    // 验证消息来源
    isValidSource(origin) {
        // 允许本地开发环境和生产环境
        const allowedOrigins = [
            window.location.origin,
            'http://localhost:5000',
            'http://127.0.0.1:5000'
        ];
        return allowedOrigins.includes(origin);
    }

    // 发送消息到市场组件
    sendMessage(message) {
        if (!this.iframe || !this.iframe.contentWindow) return;

        message.source = 'voice-app';
        this.iframe.contentWindow.postMessage(message, '*');
    }

    // 处理数据更新
    handleDataUpdate(data) {
        this.marketData = data;

        // 可以在这里更新父应用的全局状态
        if (window.app && window.app.state) {
            window.app.state.marketData = data;
        }
    }

    // 处理上传完成
    handleUploadCompleted(data) {
        console.log('Market data upload completed:', data);

        // 显示成功消息
        this.showNotification('数据上传成功', 'success');

        // 如果需要，可以在这里触发父应用的某些操作
        if (data.stats) {
            this.handleStatsUpdate(data.stats);
        }
    }

    // 处理统计信息更新
    handleStatsUpdate(stats) {
        console.log('Market stats updated:', stats);

        // 可以在这里更新父应用的仪表板或其他组件
        if (window.app && window.app.updateMarketStats) {
            window.app.updateMarketStats(stats);
        }
    }

    // 显示通知
    showNotification(message, type = 'info') {
        // 创建通知元素
        const notification = document.createElement('div');
        notification.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white font-medium z-50 transition-all duration-300 ${
            type === 'success' ? 'bg-green-500' : 
            type === 'error' ? 'bg-red-500' : 
            type === 'warning' ? 'bg-yellow-500' : 
            'bg-blue-500'
        }`;
        notification.textContent = message;

        // 添加到页面
        document.body.appendChild(notification);

        // 3秒后移除
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // 显示错误
    showError(message) {
        this.showNotification(message, 'error');
    }

    // 重试加载
    retry() {
        this.isInitialized = false;
        this.init();
    }

    // 刷新数据
    refresh() {
        if (this.iframe && this.iframe.contentWindow) {
            this.sendMessage({
                type: 'REFRESH_DATA'
            });
        }
    }

    // 上传数据
    uploadData(data) {
        this.sendMessage({
            type: 'UPLOAD_DATA',
            data: data
        });
    }

    // 销毁市场组件
    destroy() {
        if (this.iframe) {
            this.iframe.remove();
            this.iframe = null;
        }
        this.isInitialized = false;
        this.isLoading = false;
        this.marketData = null;

        const container = document.getElementById('market-container');
        if (container) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p class="mt-4 text-gray-600">加载行业动态信息...</p>
                </div>
            `;
        }

        window.removeEventListener('message', this.handleMessage.bind(this));
    }

    // 获取当前市场数据
    getData() {
        return this.marketData;
    }

    // 导出数据
    exportData() {
        if (this.iframe && this.iframe.contentWindow) {
            this.sendMessage({
                type: 'EXPORT_DATA'
            });
        }
    }
}

// 创建全局实例
window.marketIntegration = new MarketIntegration();