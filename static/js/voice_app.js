// [file name]: voice_app.js
// 模拟音频文件 (在真实项目中应为 URL)
const MOCK_AUDIO_1 = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";
const MOCK_AUDIO_2 = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3";
const MOCK_AUDIO_3 = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3";

/**
 * ------------------------------------------------
 * (我方) 特征维度定义 (All Dimensions)
 * ------------------------------------------------
 */
const allDimensions = [
    // 基础信息
    {id: 'productName', name: '音库产品名称', type: 'text', section: 'basic', required: true, filterable: false},
    {id: 'speakerId', name: '发音人代号', type: 'text', section: 'basic', required: true, filterable: true},
    {id: 'speakerName', name: '发音人真名', type: 'text', section: 'basic', required: false, filterable: true},
    {id: 'businessName', name: '业务音库名称', type: 'text', section: 'basic', required: false, filterable: true},
    {
        id: 'language',
        name: '语种',
        type: 'select',
        section: 'basic',
        options: ['中文', '英文', '日语', '韩语', '其他'],
        filterable: true
    },
    {id: 'region', name: '语种地域', type: 'text', section: 'basic', filterable: true, list: true},
    {id: 'gender', name: '性别', type: 'select', section: 'basic', options: ['男', '女', '中性'], filterable: true},
    {
        id: 'age',
        name: '年龄',
        type: 'select',
        section: 'basic',
        options: ['童声', '少年', '青年', '中年', '老年'],
        filterable: true
    },
    {id: 'style', name: '音色风格', type: 'text', section: 'basic', filterable: true, list: true},

    // 能力与数据
    {
        id: 'abilities',
        name: '音库能力',
        type: 'multiselect',
        section: 'ability',
        options: ['副语言', '情感', '风格'],
        filterable: true
    },
    {id: 'abilityDuration', name: '能力对应时长(h)', type: 'number', section: 'ability', filterable: false},
    {id: 'abilitySentences', name: '能力对应句子数', type: 'number', section: 'ability', filterable: false},
    {id: 'demoAudio', name: '音库音频 demo', type: 'file', section: 'ability', filterable: false},
    {id: 'storageUrl', name: '数据存储位置链接', type: 'url', section: 'data', filterable: false},
    {
        id: 'totalDuration',
        name: '音库数据总时长(h)',
        type: 'number',
        section: 'data',
        required: true,
        filterable: false
    },
    {
        id: 'totalSentences',
        name: '音库句子总个数',
        type: 'number',
        section: 'data',
        required: true,
        filterable: false
    },

    // 应用与制作
    {id: 'field1', name: '一级应用领域', type: 'text', section: 'app', filterable: true, list: true},
    {id: 'field2', name: '二级应用领域', type: 'text', section: 'app', filterable: true, list: true},
    {
        id: 'method',
        name: '音库制作方式',
        type: 'select',
        section: 'app',
        options: ['TTS 录制', '克隆', '合成'],
        filterable: true
    },
    {id: 'type', name: '音库形式', type: 'select', section: 'app', options: ['产品库', '实验库'], filterable: true},
    {id: 'costPerHour', name: '单位成本(元/h)', type: 'number', section: 'app', filterable: false},
    {id: 'projectName', name: '项目名称', type: 'text', section: 'app', filterable: true, list: true},
    {id: 'reuse', name: '数据复用情况', type: 'textarea', section: 'app', filterable: false},

    // 版权与来源
    {
        id: 'copyright',
        name: '版权归属',
        type: 'select',
        section: 'copyright',
        options: ['公司所有', '外部授权', '未知'],
        filterable: true
    },
    {id: 'year', name: '制作年份', type: 'number', section: 'copyright', filterable: true},
    {
        id: 'authorization',
        name: '授权情况',
        type: 'select',
        section: 'copyright',
        options: ['已授权', '部分授权', '未授权'],
        filterable: true
    },
    {
        id: 'signed',
        name: '是否签订授权书',
        type: 'select',
        section: 'copyright',
        options: ['是', '否'],
        filterable: true
    },
    {
        id: 'source',
        name: '数据来源',
        type: 'select',
        section: 'copyright',
        options: ['内部录制', '外部采购', '开源数据'],
        filterable: true
    }
];

const formSections = [
    {id: 'basic', name: '基础信息'},
    {id: 'ability', name: '能力与Demo'},
    {id: 'data', name: '数据信息'},
    {id: 'app', name: '应用与制作'},
    {id: 'copyright', name: '版权与来源'}
];

const filterDimensions = allDimensions.filter(d => d.filterable);

/**
 * ------------------------------------------------
 * (竞品) 特征维度定义 (Competitor Dimensions)
 * ------------------------------------------------
 */
const competitorDimensions = [
    {id: 'productName', name: '音库产品名称', type: 'text', required: true, filterable: false}, // 主搜索
    {
        id: 'company',
        name: '竞品公司',
        type: 'select',
        options: ['字节', '阿里', 'MinMax', 'Gemini', 'ChatGPT', 'HumeAI'],
        required: true,
        filterable: true
    },
    {
        id: 'language',
        name: '语种',
        type: 'select',
        options: ['中文', '英文', '日语', '韩语', '其他'],
        filterable: true
    },
    {id: 'region', name: '语种地域', type: 'text', filterable: true, list: true},
    {id: 'gender', name: '性别', type: 'select', options: ['男', '女', '中性'], filterable: true},
    {id: 'age', name: '年龄', type: 'select', options: ['童声', '少年', '青年', '中年', '老年'], filterable: true},
    {id: 'style', name: '音色风格', type: 'text', filterable: true, list: true},
    {id: 'abilities', name: '音库能力', type: 'multiselect', options: ['副语言', '情感', '风格'], filterable: true},
    {id: 'field1', name: '一级应用领域', type: 'text', filterable: true, list: true},
    {id: 'field2', name: '二级应用领域', type: 'text', filterable: true, list: true},
    {id: 'demoAudio', name: '音库音频 demo', type: 'file', filterable: false}
];

const competitorFilterDimensions = competitorDimensions.filter(d => d.filterable);

/**
 * ------------------------------------------------
 * 应用主逻辑 (App Logic)
 * ------------------------------------------------
 */
window.app = {
    // 修改：默认页面改为 market
    state: {
        currentPage: 'market', // 修改：从 dashboard 改为 market
        data: [],
        filteredData: [],
        currentItem: null,
        competitorData: [],
        filteredCompetitorData: [],
        currentCompetitorItem: null,
        radarData: null,
        isLoading: {
            data: false,
            competitorData: false,
            radarData: false
        },
        charts: {}
    },

    // DOM 元素引用
    elements: {
        // Nav
        navDashboard: null,
        navList: null,
        navCompetitor: null,
        pageTitle: null,
        // Page Containers
        pageDashboard: null,
        pageList: null,
        pageDetails: null,
        pageCompetitor: null,
        pageDetailsCompetitor: null,
        // (我方) List
        modal: null,
        modalTitle: null,
        modalForm: null,
        dataTableBody: null,
        datalistsContainer: null,
        advancedFiltersContainer: null,
        filterToggleText: null,
        filterToggleIcon: null,
        // (竞品) List
        modalCompetitor: null,
        modalCompetitorTitle: null,
        modalCompetitorForm: null,
        competitorDataTableBody: null,
        datalistsCompetitorContainer: null,
        advancedFiltersCompetitorContainer: null,
        filterCompetitorToggleText: null,
        filterCompetitorToggleIcon: null,

        // TTS 组件
        pageTts: null,
        navTts: null,

        // 行业动态 组件
        pageMarket: null,
        navMarket: null
    },

    // API 端点配置
    apiEndpoints: {
        getData: '/api/data',
        getCompetitorData: '/api/competitor-data',
        getRadarData: '/api/radar-data',
        getDynamicRadarData: '/api/dynamic-radar-data',
        saveData: '/api/save-data',
        saveCompetitorData: '/api/save-competitor-data',
        saveRadarData: '/api/radar-data',
        getDashboardStats: '/api/dashboard-stats'
    },

    // 雷达图数据保存方法
    saveRadarData: async function (radarData) {
        try {
            const response = await fetch(this.apiEndpoints.saveRadarData, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(radarData)
            });

            if (!response.ok) throw new Error('保存雷达图数据失败');

            const savedData = await response.json();
            this.state.radarData = savedData;
            return savedData;
        } catch (error) {
            console.error('保存雷达图数据失败:', error);
            alert('保存雷达图数据失败，请重试');
            throw error;
        }
    },

    // 初始化
    async init() {
        // 1. 绑定 DOM 元素
        this.elements.navDashboard = document.getElementById('nav-dashboard');
        this.elements.navList = document.getElementById('nav-list');
        this.elements.navCompetitor = document.getElementById('nav-competitor');
        this.elements.pageTitle = document.getElementById('pageTitle');

        this.elements.pageDashboard = document.getElementById('page-dashboard');
        this.elements.pageList = document.getElementById('page-list');
        this.elements.pageDetails = document.getElementById('page-details');
        this.elements.pageCompetitor = document.getElementById('page-competitor');
        this.elements.pageDetailsCompetitor = document.getElementById('page-details-competitor');

        this.elements.modal = document.getElementById('modal');
        this.elements.modalTitle = document.getElementById('modal-title');
        this.elements.modalForm = document.getElementById('modal-form').querySelector('.grid');
        this.elements.dataTableBody = document.getElementById('data-table-body');
        this.elements.datalistsContainer = document.getElementById('datalists-container');
        this.elements.advancedFiltersContainer = document.getElementById('advanced-filters').querySelector('.grid');
        this.elements.filterToggleText = document.getElementById('filter-toggle-text');
        this.elements.filterToggleIcon = document.getElementById('filter-toggle-icon');

        this.elements.modalCompetitor = document.getElementById('modal-competitor');
        this.elements.modalCompetitorTitle = document.getElementById('modal-competitor-title');
        this.elements.modalCompetitorForm = document.getElementById('modal-competitor-form').querySelector('.grid');
        this.elements.competitorDataTableBody = document.getElementById('competitor-data-table-body');
        this.elements.datalistsCompetitorContainer = document.getElementById('datalists-competitor-container');
        this.elements.advancedFiltersCompetitorContainer = document.getElementById('advanced-filters-competitor').querySelector('.grid');
        this.elements.filterCompetitorToggleText = document.getElementById('filter-competitor-toggle-text');
        this.elements.filterCompetitorToggleIcon = document.getElementById('filter-competitor-toggle-icon');

        // TTS 元素绑定
        this.elements.pageTts = document.getElementById('page-tts');
        this.elements.navTts = document.getElementById('nav-tts');

        // 行业动态
        this.elements.pageMarket = document.getElementById('page-market');
        this.elements.navMarket = document.getElementById('nav-market');

        // 2. 加载数据
        try {
            await this.loadData();
            await this.loadCompetitorData();
            await this.loadRadarData();
        } catch (error) {
            console.error('数据加载失败:', error);
            alert('数据加载失败，请刷新页面重试');
            return;
        }

        // 3. 渲染应用
        // (我方)
        this.buildDatalists();
        this.buildModalForm();
        this.buildAdvancedFilters();
        this.renderTable();

        // (竞品)
        this.buildCompetitorDatalists();
        this.buildCompetitorModalForm();
        this.buildCompetitorAdvancedFilters();
        this.renderCompetitorTable();

        // 修改：看板相关初始化改为懒加载，只在需要时调用
        // 不在这里调用 renderDashboard() 和 renderRadarChart()

        // 4. 默认导航 - 直接导航到 market 页面
        // 隐藏所有页面
        this.elements.pageDashboard.classList.add('hidden');
        this.elements.pageList.classList.add('hidden');
        this.elements.pageDetails.classList.add('hidden');
        this.elements.pageCompetitor.classList.add('hidden');
        this.elements.pageDetailsCompetitor.classList.add('hidden');
        this.elements.pageTts.classList.add('hidden');

        // 显示市场页面
        this.elements.pageMarket.classList.remove('hidden');
        this.elements.pageTitle.innerText = '音视频生成行业动态信息';

        // 设置导航激活状态
        if (this.elements.navMarket) {
            this.elements.navMarket.classList.add('bg-gray-700', 'text-white');
        }

        // 初始化市场集成
        setTimeout(() => {
            if (window.marketIntegration && typeof window.marketIntegration.init === 'function') {
                window.marketIntegration.init();
            }
        }, 100);

        console.log("音库管理后台已初始化。");
    },

    // 加载我方数据
    async loadData() {
        this.state.isLoading.data = true;
        try {
            const response = await fetch(this.apiEndpoints.getData);
            if (!response.ok) throw new Error('数据加载失败');
            this.state.data = await response.json();
            this.state.filteredData = [...this.state.data];
        } catch (error) {
            console.error('加载我方数据失败:', error);
            throw error;
        } finally {
            this.state.isLoading.data = false;
        }
    },

    // 加载竞品数据
    async loadCompetitorData() {
        this.state.isLoading.competitorData = true;
        try {
            const response = await fetch(this.apiEndpoints.getCompetitorData);
            if (!response.ok) throw new Error('竞品数据加载失败');
            this.state.competitorData = await response.json();
            this.state.filteredCompetitorData = [...this.state.competitorData];
        } catch (error) {
            console.error('加载竞品数据失败:', error);
            throw error;
        } finally {
            this.state.isLoading.competitorData = false;
        }
    },

    // 加载雷达图数据
    async loadRadarData() {
        try {
            // 使用动态雷达图端点
            const response = await fetch(this.apiEndpoints.getDynamicRadarData);
            if (!response.ok) throw new Error('雷达图数据加载失败');
            this.state.radarData = await response.json();
        } catch (error) {
            console.error('加载雷达图数据失败:', error);
            // 后备方案：如果动态计算失败，使用静态数据
            const staticResponse = await fetch(this.apiEndpoints.getRadarData);
            if (staticResponse.ok) {
                this.state.radarData = await staticResponse.json();
            } else {
                // 最后的备用数据
                this.state.radarData = this.getFallbackRadarData();
            }
        }
    },

    // 雷达图备用数据
    getFallbackRadarData() {
        return {
            labels: ['音库数量', '多语言', '地域', '应用', '风格', '能力'],
            datasets: [{
                label: '数据加载中',
                data: [50, 50, 50, 50, 50, 50],
                backgroundColor: 'rgba(200, 200, 200, 0.2)',
                borderColor: 'rgba(200, 200, 200, 1)',
                pointBackgroundColor: 'rgba(200, 200, 200, 1)'
            }]
        };
    },

    /**
     * ------------------------------------------------
     * 导航 (Navigation)
     * ------------------------------------------------
     */
    navigateTo(page) {
        this.state.currentPage = page;

        // 隐藏所有页面
        this.elements.pageDashboard.classList.add('hidden');
        this.elements.pageList.classList.add('hidden');
        this.elements.pageDetails.classList.add('hidden');
        this.elements.pageCompetitor.classList.add('hidden');
        this.elements.pageDetailsCompetitor.classList.add('hidden');
        this.elements.pageTts.classList.add('hidden');
        this.elements.pageMarket.classList.add('hidden');

        // 移除导航激活状态
        if (this.elements.navDashboard) this.elements.navDashboard.classList.remove('bg-gray-700', 'text-white');
        if (this.elements.navList) this.elements.navList.classList.remove('bg-gray-700', 'text-white');
        if (this.elements.navCompetitor) this.elements.navCompetitor.classList.remove('bg-gray-700', 'text-white');
        if (this.elements.navTts) this.elements.navTts.classList.remove('bg-gray-700', 'text-white');
        if (this.elements.navMarket) this.elements.navMarket.classList.remove('bg-gray-700', 'text-white');

        // 显示目标页面
        if (page === 'dashboard') {
            this.elements.pageDashboard.classList.remove('hidden');
            this.elements.pageTitle.innerText = '音库数据竞争力分析';
            if (this.elements.navDashboard) {
                this.elements.navDashboard.classList.add('bg-gray-700', 'text-white');
            }
            // 修改：只在第一次进入看板页面时渲染
            if (!this.state.charts['chart-language']) {
                this.renderDashboard();
            }
        } else if (page === 'list') {
            if (!this.elements.navList) {
                alert('音库资源列表功能已禁用');
                this.navigateTo('dashboard');
                return;
            }
            this.elements.pageList.classList.remove('hidden');
            this.elements.pageTitle.innerText = '音库资源列表';
            if (this.elements.navList) {
                this.elements.navList.classList.add('bg-gray-700', 'text-white');
            }
        } else if (page === 'details') {
            this.elements.pageDetails.classList.remove('hidden');
            this.elements.pageTitle.innerText = '音库详情';
            if (this.elements.navList) {
                this.elements.navList.classList.add('bg-gray-700', 'text-white');
            }
        } else if (page === 'competitor') {
            this.elements.pageCompetitor.classList.remove('hidden');
            this.elements.pageTitle.innerText = '竞品音库对比';
            if (this.elements.navCompetitor) {
                this.elements.navCompetitor.classList.add('bg-gray-700', 'text-white');
            }
            this.renderCompetitorTable();
        } else if (page === 'details-competitor') {
            this.elements.pageDetailsCompetitor.classList.remove('hidden');
            this.elements.pageTitle.innerText = '竞品音库详情';
            if (this.elements.navCompetitor) {
                this.elements.navCompetitor.classList.add('bg-gray-700', 'text-white');
            }
        } else if (page === 'tts') {
            this.elements.pageTts.classList.remove('hidden');
            this.elements.pageTitle.innerText = '语言合成市场监控';
            if (this.elements.navTts) {
                this.elements.navTts.classList.add('bg-gray-700', 'text-white');
            }
            setTimeout(() => {
                if (window.ttsIntegration && typeof window.ttsIntegration.init === 'function') {
                    window.ttsIntegration.init();
                }
            }, 100);
        } else if (page === 'market') {
            this.elements.pageMarket.classList.remove('hidden');
            this.elements.pageTitle.innerText = '音视频生成行业动态信息';
            if (this.elements.navMarket) {
                this.elements.navMarket.classList.add('bg-gray-700', 'text-white');
            }
            setTimeout(() => {
                if (window.marketIntegration && typeof window.marketIntegration.init === 'function') {
                    window.marketIntegration.init();
                }
            }, 100);
        }
    },

    /**
     * ------------------------------------------------
     * 看板 (Dashboard)
     * ------------------------------------------------
     */
    renderDashboard() {
        // 1. KPI 计算 - 添加安全检查
        const totalCount = this.state.data.length;
        const totalDuration = this.state.data.reduce((sum, item) => sum + (parseFloat(item.totalDuration) || 0), 0);
        const totalCost = this.state.data.reduce((sum, item) => sum + (parseFloat(item.costPerHour) || 0) * (parseFloat(item.totalDuration) || 0), 0);

        // 添加安全检查：确保元素存在
        const kpiTotalCount = document.getElementById('kpi-total-count');
        const kpiTotalDuration = document.getElementById('kpi-total-duration');
        const kpiTotalCost = document.getElementById('kpi-total-cost');

        if (kpiTotalCount) kpiTotalCount.innerText = totalCount;
        if (kpiTotalDuration) kpiTotalDuration.innerText = totalDuration.toFixed(1);
        if (kpiTotalCost) kpiTotalCost.innerText = `¥${(totalCost / 10000).toFixed(2)}`;

        // 2. 渲染雷达图
        this.renderRadarChart();

        // 3. 渲染所有请求的图表 - 只在元素存在时渲染
        this.renderChart('chart-language', 'language', '语种分布', 'doughnut');
        this.renderChart('chart-gender', 'gender', '性别分布', 'pie');
        this.renderChart('chart-age', 'age', '年龄分布', 'doughnut');
        this.renderChart('chart-style', 'style', '音色风格', 'bar');
        this.renderChart('chart-region', 'region', '语种地域', 'pie');
        this.renderChart('chart-abilities', 'abilities', '音库能力', 'bar', true);
        this.renderChart('chart-field1', 'field1', '一级应用领域', 'bar');
        this.renderChart('chart-field2', 'field2', '二级应用领域', 'bar');
        this.renderChart('chart-copyright', 'copyright', '版权归属', 'pie');
        this.renderChart('chart-year', 'year', '制作年份', 'bar');
        this.renderChart('chart-authorization', 'authorization', '授权情况', 'doughnut');
        this.renderChart('chart-signed', 'signed', '是否签订授权书', 'pie');
    },

    renderChart(canvasId, dataKey, chartTitle, chartType, isArray = false) {
        const ctx = document.getElementById(canvasId);
        if (!ctx) return; // 如果元素不存在，直接返回

        let counts;
        if (isArray) {
            counts = this.state.data.reduce((acc, item) => {
                const keys = item[dataKey] || [];
                if (keys.length === 0) {
                    acc['无'] = (acc['无'] || 0) + 1;
                } else {
                    keys.forEach(key => {
                        acc[key] = (acc[key] || 0) + 1;
                    });
                }
                return acc;
            }, {});
        } else {
            counts = this.state.data.reduce((acc, item) => {
                const key = item[dataKey] || '未知';
                acc[key] = (acc[key] || 0) + 1;
                return acc;
            }, {});
        }
        const labels = Object.keys(counts);
        const data = Object.values(counts);

        if (this.state.charts[canvasId]) {
            this.state.charts[canvasId].destroy();
        }
        this.state.charts[canvasId] = new Chart(ctx.getContext('2d'), {
            type: chartType,
            data: {
                labels: labels,
                datasets: [{
                    label: chartTitle,
                    data: data,
                    backgroundColor: ['rgba(79, 70, 229, 0.7)', 'rgba(59, 130, 246, 0.7)', 'rgba(14, 165, 233, 0.7)', 'rgba(34, 197, 94, 0.7)', 'rgba(234, 179, 8, 0.7)', 'rgba(249, 115, 22, 0.7)', 'rgba(239, 68, 68, 0.7)', 'rgba(139, 92, 246, 0.7)', 'rgba(20, 184, 166, 0.7)', 'rgba(217, 70, 239, 0.7)', 'rgba(107, 114, 128, 0.7)'],
                    borderColor: '#ffffff',
                    borderWidth: 1.5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: (chartType === 'doughnut' || chartType === 'pie') ? 'bottom' : 'none',
                        labels: {padding: 20, boxWidth: 12}
                    }
                },
                scales: (chartType === 'bar') ? {y: {beginAtZero: true}} : {}
            }
        });
    },

    // 雷达图
    renderRadarChart() {
        const canvasId = 'chart-radar';
        const ctx = document.getElementById(canvasId);
        if (!ctx) {
            console.warn('雷达图 canvas 元素未找到');
            return;
        }

        if (this.state.charts[canvasId]) {
            this.state.charts[canvasId].destroy();
        }

        // 使用从后端获取的雷达图数据
        this.state.charts[canvasId] = new Chart(ctx.getContext('2d'), {
            type: 'radar',
            data: this.state.radarData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            boxWidth: 12
                        }
                    }
                },
                scales: {
                    r: {
                        angleLines: {display: true},
                        suggestedMin: 0,
                        suggestedMax: 100,
                        pointLabels: {
                            font: {size: 13}
                        }
                    }
                }
            }
        });
    },

    /**
     * ------------------------------------------------
     * (我方) 列表 (List)
     * ------------------------------------------------
     */
    renderTable() {
        this.elements.dataTableBody.innerHTML = '';
        const data = this.state.filteredData;
        if (data.length === 0) {
            this.elements.dataTableBody.innerHTML = `<tr><td colspan="11" class="px-6 py-12 text-center text-gray-500"><h3 class="mt-2 text-sm font-medium text-gray-900">未找到匹配项</h3><p class="mt-1 text-sm text-gray-500">请尝试调整筛选条件。</p></td></tr>`;
            return;
        }
        data.forEach(item => {
            const row = `
                    <tr class="hover:bg-gray-50">
                        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${item.speakerId || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.productName || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.language || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.region || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.gender || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.age || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.style || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.field1 || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.field2 || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.totalDuration || 0}h</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button onclick="app.viewItem('${item.id}')" class="text-indigo-600 hover:text-indigo-900 mr-3">查看</button>
                            <button onclick="app.openModal('${item.id}')" class="text-red-600 hover:text-red-900">编辑</button>
                        </td>
                    </tr>`;
            this.elements.dataTableBody.innerHTML += row;
        });
    },

    /**
     * ------------------------------------------------
     * (我方) 筛选 (Filters)
     * ------------------------------------------------
     */
    buildAdvancedFilters() {
        let filterHtml = '';
        filterDimensions.forEach(dim => {
            filterHtml += `<div>${this.createFilterField(dim, 'filter')}</div>`;
        });
        this.elements.advancedFiltersContainer.innerHTML = filterHtml;
    },

    createFilterField(dim, prefix) {
        const label = `<label for="${prefix}-${dim.id}" class="block text-sm font-medium text-gray-700 mb-1">${dim.name}</label>`;
        const commonClasses = "filter-input w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm";

        switch (dim.type) {
            case 'text':
            case 'number':
                return `${label}<input type="${dim.type}" id="${prefix}-${dim.id}" data-key="${dim.id}" list="datalist-${dim.id}" class="${commonClasses}" placeholder="${dim.name}...">`;
            case 'select':
            case 'multiselect':
                const options = dim.id === 'abilities' ? dim.options.concat('无') : (dim.options || []);
                return `${label}<select id="${prefix}-${dim.id}" data-key="${dim.id}" class="${commonClasses}"><option value="">全部</option>${options.map(opt => `<option value="${opt}">${opt}</option>`).join('')}</select>`;
            default:
                return '';
        }
    },

    toggleAdvancedFilters() {
        const el = document.getElementById('advanced-filters');
        const isHidden = el.classList.toggle('hidden');
        if (isHidden) {
            this.elements.filterToggleText.innerText = '高级筛选';
            this.elements.filterToggleIcon.classList.remove('rotate-180');
        } else {
            this.elements.filterToggleText.innerText = '收起筛选';
            this.elements.filterToggleIcon.classList.add('rotate-180');
        }
    },

    applyFilters() {
        const filterValues = {};
        filterValues.productName = document.getElementById('filter-search-name').value.toLowerCase();
        filterDimensions.forEach(dim => {
            const el = document.getElementById(`filter-${dim.id}`);
            if (el) filterValues[dim.id] = el.value;
        });

        this.state.filteredData = this.state.data.filter(item => {
            let matches = true;
            if (filterValues.productName && !(item.productName || '').toLowerCase().includes(filterValues.productName)) matches = false;
            for (const dim of filterDimensions) {
                const filterVal = filterValues[dim.id];
                if (!filterVal) continue;
                const itemVal = item[dim.id];
                if (dim.type === 'multiselect') {
                    if (filterVal === '无' && itemVal.length > 0) {
                        matches = false;
                        break;
                    }
                    if (filterVal !== '无' && !itemVal.includes(filterVal)) {
                        matches = false;
                        break;
                    }
                } else if (dim.type === 'text' || dim.type === 'number') {
                    if (!(itemVal || '').toString().toLowerCase().includes(filterVal.toLowerCase())) {
                        matches = false;
                        break;
                    }
                } else if (dim.type === 'select') {
                    if (itemVal !== filterVal) {
                        matches = false;
                        break;
                    }
                }
            }
            return matches;
        });
        this.renderTable();
    },

    resetFilters() {
        document.getElementById('filter-search-name').value = '';
        document.querySelectorAll('#advanced-filters .filter-input').forEach(input => input.value = '');
        this.state.filteredData = [...this.state.data];
        this.renderTable();
    },

    /**
     * ------------------------------------------------
     * (我方) 详情 (Details)
     * ------------------------------------------------
     */
    viewItem(id) {
        const item = this.state.data.find(d => d.id === id);
        if (!item) return;
        this.state.currentItem = item;

        document.getElementById('detail-productName').innerText = item.productName || '音库详情';
        allDimensions.forEach(dim => {
            const el = document.getElementById(`detail-${dim.id}`);
            if (el) {
                let value = item[dim.id];
                if (value === undefined || value === null) value = 'N/A';
                if (dim.id === 'productName') document.getElementById('detail-productName-sub').innerText = value;
                else if (dim.type === 'multiselect') el.innerText = (value.length > 0) ? value.join(', ') : 'N/A';
                else if (dim.id === 'abilityDuration' || dim.id === 'totalDuration') el.innerText = `${value || 0}h`;
                else if (dim.id === 'abilitySentences' || dim.id === 'totalSentences' || dim.id === 'costPerHour') el.innerText = (value || 0).toLocaleString();
                else if (dim.id === 'reuse') el.innerText = value.count > 0 ? `${value.count}次(项目: ${value.projects.join(', ')})` : '0次';
                else if (dim.id === 'storageUrl') {
                    if (value !== 'N/A' && value) {
                        el.href = value;
                        el.innerText = '点击查看';
                    } else {
                        el.innerText = 'N/A';
                        el.href = '#';
                    }
                } else el.innerText = value;
            }
        });
        document.getElementById('detail-demoAudio').src = item.demoAudio || '';
        this.navigateTo('details');
    },

    /**
     * ------------------------------------------------
     * (我方) 新增/编辑 (Add/Edit Modal)
     * ------------------------------------------------
     */
    buildModalForm() {
        let formHtml = '';
        formSections.forEach(section => {
            formHtml += `<div class="col-span-1 md:col-span-3 pt-4 first:pt-0"><h4 class="text-base font-semibold text-indigo-600 border-b border-indigo-200 pb-2 mb-4">${section.name}</h4></div>`;
            allDimensions.filter(dim => dim.section === section.id).forEach(dim => {
                formHtml += `<div class="col-span-1">${this.createFormField(dim, 'form', 'datalist')}</div>`;
            });
        });
        this.elements.modalForm.innerHTML = formHtml;
    },

    createFormField(dim, prefix, datalistPrefix) {
        const label = `<label for="${prefix}-${dim.id}" class="block text-sm font-medium text-gray-700 mb-1">${dim.name}${dim.required ? '<span class="text-red-500">*</span>' : ''}</label>`;
        const commonClasses = "form-field w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500";
        switch (dim.type) {
            case 'text':
            case 'url':
            case 'number':
                return `<div>${label}<input type="${dim.type === 'url' ? 'text' : dim.type}" id="${prefix}-${dim.id}" data-key="${dim.id}" list="${datalistPrefix}-${dim.id}" class="${commonClasses}"></div>`;
            case 'select':
                return `<div>${label}<select id="${prefix}-${dim.id}" data-key="${dim.id}" class="${commonClasses}"><option value="">-- 请选择 --</option>${(dim.options || []).map(opt => `<option value="${opt}">${opt}</option>`).join('')}</select></div>`;
            case 'multiselect':
                return `<div><span class="block text-sm font-medium text-gray-700 mb-1">${dim.name}</span><div class="flex flex-wrap gap-x-4 gap-y-2 mt-2">${(dim.options || []).map(opt => `<label class="inline-flex items-center"><input type="checkbox" data-key="${dim.id}" value="${opt}" class="form-field-multi h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"><span class="ml-2 text-sm text-gray-600">${opt}</span></label>`).join('')}</div></div>`;
            case 'textarea':
                return `<div>${label}<textarea id="${prefix}-${dim.id}" data-key="${dim.id}" rows="2" class="${commonClasses}" placeholder="复用情况说明..."></textarea></div>`;
            case 'file':
                return `<div>${label}<input type="file" id="${prefix}-${dim.id}" data-key="${dim.id}" class="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"><span class="text-xs text-gray-500 mt-1 block">模拟上传，不会实际保存。</span></div>`;
            default:
                return '';
        }
    },

    buildDatalists() {
        let datalistHtml = '';
        const keys = allDimensions.filter(d => d.list).map(d => d.id);
        keys.forEach(key => {
            const uniqueValues = [...new Set(this.state.data.map(item => item[key]).filter(Boolean))];
            if (uniqueValues.length > 0) {
                datalistHtml += `<datalist id="datalist-${key}">${uniqueValues.map(val => `<option value="${val}">`).join('')}</datalist>`;
            }
        });
        this.elements.datalistsContainer.innerHTML = datalistHtml;
    },

    openModal(id) {
        const form = document.getElementById('modal-form');
        form.reset();
        form.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
        if (id) {
            this.state.currentItem = this.state.data.find(item => item.id === id);
            if (!this.state.currentItem) return;
            this.elements.modalTitle.innerText = '编辑音库';
            document.getElementById('form-id').value = id;
            allDimensions.forEach(dim => {
                const value = this.state.currentItem[dim.id];
                if (value === undefined) return;
                if (dim.type === 'multiselect') {
                    (value || []).forEach(opt => {
                        const cb = form.querySelector(`input[data-key="${dim.id}"][value="${opt}"]`);
                        if (cb) cb.checked = true;
                    });
                } else if (dim.id === 'reuse') {
                    const el = document.getElementById(`form-${dim.id}`);
                    if (el) {
                        if (value && typeof value === 'object') {
                            el.value = value.count > 0 ?
                                `${value.count}次 (项目: ${value.projects.join(', ')})` :
                                '0次';
                        } else {
                            el.value = '0次';
                        }
                    }
                } else if (dim.type !== 'file') {
                    const el = document.getElementById(`form-${dim.id}`);
                    if (el) el.value = value;
                }
            });
        } else {
            this.state.currentItem = null;
            this.elements.modalTitle.innerText = '新增音库';
            document.getElementById('form-id').value = '';
            const reuseEl = document.getElementById('form-reuse');
            if (reuseEl) reuseEl.value = '0次';
        }
        this.elements.modal.classList.remove('hidden');
    },

    async saveItem() {
        const self = this;
        const id = document.getElementById('form-id').value;
        const form = document.getElementById('modal-form');
        let newItem = {};

        try {
            if (id) {
                newItem = {...self.state.data.find(item => item.id === id)};
            } else {
                newItem.id = 'T' + (self.state.data.length + 1000);
                newItem.abilities = [];
                newItem.reuse = {count: 0, projects: []};
            }

            // 收集表单数据
            allDimensions.forEach(dim => {
                const el = document.getElementById(`form-${dim.id}`);
                if (!el && dim.type !== 'multiselect') return;

                switch (dim.type) {
                    case 'multiselect':
                        newItem[dim.id] = Array.from(form.querySelectorAll(`input[data-key="${dim.id}"]:checked`)).map(cb => cb.value);
                        break;
                    case 'number':
                        const numValue = parseFloat(el.value) || 0;
                        newItem[dim.id] = numValue;
                        break;
                    case 'reuse':
                        if (!id) newItem[dim.id] = {count: 0, projects: []};
                        break;
                    case 'file':
                        if (el.files && el.files.length > 0) newItem.demoAudio = MOCK_AUDIO_3;
                        break;
                    default:
                        if (el) newItem[dim.id] = el.value || '';
                }
            });

            console.log("=== 准备发送的数据 ===");
            console.log(newItem);

            // 验证必填字段
            const validationErrors = self.validateRequiredFields(newItem);
            if (validationErrors.length > 0) {
                alert(`请填写以下必填字段：\n${validationErrors.join('\n')}`);
                return;
            }

            const response = await fetch(self.apiEndpoints.saveData, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newItem)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || '保存失败');
            }

            const savedItem = await response.json();

            // 更新前端状态
            if (id) {
                self.state.data[self.state.data.findIndex(item => item.id === id)] = savedItem;
            } else {
                self.state.data.push(savedItem);
            }

            self.applyFilters();
            self.renderDashboard();
            self.buildDatalists();
            self.closeModal();

        } catch (error) {
            console.error('保存失败:', error);
            alert(`保存失败: ${error.message}`);
        }
    },

    closeModal() {
        if (this.elements && this.elements.modal) {
            this.elements.modal.classList.add('hidden');
        } else {
            console.warn('closeModal: modal element not found');
        }
    },

    validateRequiredFields(formData) {
        const errors = [];

        allDimensions.forEach(dim => {
            if (dim.required) {
                const value = formData[dim.id];
                if (value === undefined || value === null || value === '') {
                    errors.push(`${dim.name}是必填字段`);
                }
            }
        });

        return errors;
    },

    /**
     * ------------------------------------------------
     * (竞品) 列表 (Competitor List)
     * ------------------------------------------------
     */
    renderCompetitorTable() {
        this.elements.competitorDataTableBody.innerHTML = '';
        const data = this.state.filteredCompetitorData;
        if (data.length === 0) {
            this.elements.competitorDataTableBody.innerHTML = `<tr><td colspan="10" class="px-6 py-12 text-center text-gray-500"><h3 class="mt-2 text-sm font-medium text-gray-900">未找到匹配项</h3><p class="mt-1 text-sm text-gray-500">请尝试调整筛选条件。</p></td></tr>`;
            return;
        }
        data.forEach(item => {
            const row = `
                    <tr class="hover:bg-gray-50">
                        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${item.productName || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.language || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.region || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.gender || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.age || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.style || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${(item.abilities || []).join(', ') || 'N/A'}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.field1 || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">${item.field2 || ''}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button onclick="app.viewCompetitorItem('${item.id}')" class="text-indigo-600 hover:text-indigo-900 mr-3">查看</button>
                            <button onclick="app.openCompetitorModal('${item.id}')" class="text-red-600 hover:text-red-900">编辑</button>
                        </td>
                    </tr>`;
            this.elements.competitorDataTableBody.innerHTML += row;
        });
    },

    /**
     * ------------------------------------------------
     * (竞品) 筛选 (Competitor Filters)
     * ------------------------------------------------
     */
    buildCompetitorAdvancedFilters() {
        let filterHtml = '';
        competitorFilterDimensions.forEach(dim => {
            filterHtml += `<div>${this.createFilterField(dim, 'filter-competitor')}</div>`;
        });
        this.elements.advancedFiltersCompetitorContainer.innerHTML = filterHtml;
    },

    toggleCompetitorAdvancedFilters() {
        const el = document.getElementById('advanced-filters-competitor');
        const isHidden = el.classList.toggle('hidden');
        if (isHidden) {
            this.elements.filterCompetitorToggleText.innerText = '高级筛选';
            this.elements.filterCompetitorToggleIcon.classList.remove('rotate-180');
        } else {
            this.elements.filterCompetitorToggleText.innerText = '收起筛选';
            this.elements.filterCompetitorToggleIcon.classList.add('rotate-180');
        }
    },

    applyCompetitorFilters() {
        const filterValues = {};
        filterValues.productName = document.getElementById('filter-competitor-search-name').value.toLowerCase();
        competitorFilterDimensions.forEach(dim => {
            const el = document.getElementById(`filter-competitor-${dim.id}`);
            if (el) filterValues[dim.id] = el.value;
        });

        this.state.filteredCompetitorData = this.state.competitorData.filter(item => {
            let matches = true;
            if (filterValues.productName && !(item.productName || '').toLowerCase().includes(filterValues.productName)) matches = false;
            for (const dim of competitorFilterDimensions) {
                const filterVal = filterValues[dim.id];
                if (!filterVal) continue;
                const itemVal = item[dim.id];
                if (dim.type === 'multiselect') {
                    if (filterVal === '无' && itemVal.length > 0) {
                        matches = false;
                        break;
                    }
                    if (filterVal !== '无' && !itemVal.includes(filterVal)) {
                        matches = false;
                        break;
                    }
                } else if (dim.type === 'text' || dim.type === 'number') {
                    if (!(itemVal || '').toString().toLowerCase().includes(filterVal.toLowerCase())) {
                        matches = false;
                        break;
                    }
                } else if (dim.type === 'select') {
                    if (itemVal !== filterVal) {
                        matches = false;
                        break;
                    }
                }
            }
            return matches;
        });
        this.renderCompetitorTable();
    },

    resetCompetitorFilters() {
        document.getElementById('filter-competitor-search-name').value = '';
        document.querySelectorAll('#advanced-filters-competitor .filter-input').forEach(input => input.value = '');
        this.state.filteredCompetitorData = [...this.state.competitorData];
        this.renderCompetitorTable();
    },

    /**
     * ------------------------------------------------
     * (竞品) 详情 (Competitor Details)
     * ------------------------------------------------
     */
    viewCompetitorItem(id) {
        const item = this.state.competitorData.find(d => d.id === id);
        if (!item) return;
        this.state.currentCompetitorItem = item;

        document.getElementById('detail-competitor-productName').innerText = item.productName || '竞品音库详情';
        competitorDimensions.forEach(dim => {
            const el = document.getElementById(`detail-competitor-${dim.id}`);
            if (el) {
                let value = item[dim.id];
                if (value === undefined || value === null) value = 'N/A';
                if (dim.id === 'productName') document.getElementById('detail-competitor-productName-sub').innerText = value;
                else if (dim.type === 'multiselect') el.innerText = (value.length > 0) ? value.join(', ') : 'N/A';
                else el.innerText = value;
            }
        });
        document.getElementById('detail-competitor-demoAudio').src = item.demoAudio || '';
        this.navigateTo('details-competitor');
    },

    /**
     * ------------------------------------------------
     * (竞品) 新增/编辑 (Competitor Add/Edit Modal)
     * ------------------------------------------------
     */
    buildCompetitorModalForm() {
        let formHtml = '';
        competitorDimensions.forEach(dim => {
            formHtml += `<div class="col-span-1">${this.createFormField(dim, 'form-competitor', 'datalist-competitor')}</div>`;
        });
        this.elements.modalCompetitorForm.innerHTML = formHtml;
    },

    buildCompetitorDatalists() {
        let datalistHtml = '';
        const keys = competitorDimensions.filter(d => d.list).map(d => d.id);
        keys.forEach(key => {
            const uniqueValues = [...new Set(this.state.competitorData.map(item => item[key]).filter(Boolean))];
            if (uniqueValues.length > 0) {
                datalistHtml += `<datalist id="datalist-competitor-${key}">${uniqueValues.map(val => `<option value="${val}">`).join('')}</datalist>`;
            }
        });
        this.elements.datalistsCompetitorContainer.innerHTML = datalistHtml;
    },

    openCompetitorModal(id) {
        const form = document.getElementById('modal-competitor-form');
        form.reset();
        form.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
        if (id) {
            this.state.currentCompetitorItem = this.state.competitorData.find(item => item.id === id);
            if (!this.state.currentCompetitorItem) return;
            this.elements.modalCompetitorTitle.innerText = '编辑竞品音库';
            document.getElementById('form-competitor-id').value = id;
            competitorDimensions.forEach(dim => {
                const value = this.state.currentCompetitorItem[dim.id];
                if (value === undefined) return;
                if (dim.type === 'multiselect') {
                    (value || []).forEach(opt => {
                        const cb = form.querySelector(`input[data-key="${dim.id}"][value="${opt}"]`);
                        if (cb) cb.checked = true;
                    });
                } else if (dim.type !== 'file') {
                    const el = document.getElementById(`form-competitor-${dim.id}`);
                    if (el) el.value = value;
                }
            });
        } else {
            this.state.currentCompetitorItem = null;
            this.elements.modalCompetitorTitle.innerText = '新增竞品音库';
            document.getElementById('form-competitor-id').value = '';
        }
        this.elements.modalCompetitor.classList.remove('hidden');
    },

    closeCompetitorModal() {
        this.elements.modalCompetitor.classList.add('hidden');
    },

    validateCompetitorRequiredFields(formData) {
        const errors = [];

        const requiredFields = [
            {id: 'productName', name: '音库产品名称'},
            {id: 'company', name: '竞品公司'}
        ];

        requiredFields.forEach(field => {
            const value = formData[field.id];
            if (value === undefined || value === null || value === '') {
                errors.push(`${field.name}是必填字段`);
            }
        });

        return errors;
    },

    async saveCompetitorItem() {
        const id = document.getElementById('form-competitor-id').value;
        const form = document.getElementById('modal-competitor-form');
        let newItem = {};

        try {
            if (id) {
                newItem = {...this.state.competitorData.find(item => item.id === id)};
            } else {
                newItem.id = 'C' + (this.state.competitorData.length + 100) + Math.floor(Math.random() * 100);
                newItem.abilities = [];
            }

            // 收集表单数据
            competitorDimensions.forEach(dim => {
                const el = document.getElementById(`form-competitor-${dim.id}`);
                if (!el && dim.type !== 'multiselect') return;

                switch (dim.type) {
                    case 'multiselect':
                        newItem[dim.id] = Array.from(form.querySelectorAll(`input[data-key="${dim.id}"]:checked`)).map(cb => cb.value);
                        break;
                    case 'file':
                        if (el.files && el.files.length > 0) newItem.demoAudio = MOCK_AUDIO_1;
                        break;
                    default:
                        if (el) newItem[dim.id] = el.value || '';
                }
            });

            console.log("=== 准备发送的竞品数据 ===");
            console.log(newItem);

            // 验证必填字段
            const validationErrors = this.validateCompetitorRequiredFields(newItem);
            if (validationErrors.length > 0) {
                alert(`请填写以下必填字段：\n${validationErrors.join('\n')}`);
                return;
            }

            // 发送数据到后端
            const response = await fetch(this.apiEndpoints.saveCompetitorData, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newItem)
            });

            if (!response.ok) throw new Error('保存失败');

            const savedItem = await response.json();

            // 更新前端状态
            if (id) {
                this.state.competitorData[this.state.competitorData.findIndex(item => item.id === id)] = savedItem;
            } else {
                this.state.competitorData.push(savedItem);
            }

            this.applyCompetitorFilters();
            this.buildCompetitorDatalists();
            this.closeCompetitorModal();
        } catch (error) {
            console.error('保存失败:', error);
            alert('保存失败，请重试');
        }
    }
};

// DOM 加载完毕后启动 App
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});