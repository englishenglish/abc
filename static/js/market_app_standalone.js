// static/js/market_app_standalone.js

/**
 * ==========================================
 * 1. 配置与常量 (Configuration)
 * ==========================================
 */
const CONFIG = {
    api: {
        baseUrl: '', // 相对路径，生产环境可修改
        timeout: 30000,
        retryAttempts: 3,
        endpoints: {
            getAllData: '/market/api/market-data',
            getLastUpdateTime: '/market/api/market-data/last-update',
            getStats: '/market/api/market-data/stats',
            refreshData: '/market/api/market-data/refresh',
            getReports: '/market/api/market-data/reports'
        }
    },

    // 行业全景固定标签顺序
    categoryOrder: [
        "语音合成", "语音克隆", "音色创造", "语音交互", "音频推理",
        "智能交互", "语音识别（ASR）", "语音翻译", "数字人", "视频生成",
        "图像生成", "音乐生成", "大模型", "报告观点", "数据集",
        "智能硬件", "行业动态", "功能应用", "评测", "其他"
    ],


    // 徽章颜色配置
    badgeColors: {
        'red': "bg-red-100 text-red-800 border-red-200",
        'indigo': "bg-indigo-100 text-indigo-800 border-indigo-200",
        'green': "bg-green-100 text-green-800 border-green-200",
        'blue': "bg-blue-100 text-blue-800 border-blue-200",
        'gray': "bg-slate-100 text-slate-700 border-slate-200",
        'default': "bg-blue-100 text-blue-800 border-blue-200"
    }
};

/**
 * ==========================================
 * 2. 工具函数 (Utilities)
 * ==========================================
 */
const Utils = {
    // 日期格式化 (使用 Intl API)
    formatDate(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr.replace(/\./g, '-'));
        if (isNaN(date.getTime())) return dateStr;

        const now = new Date();
        const isThisYear = date.getFullYear() === now.getFullYear();

        const options = {
            month: 'numeric',
            day: 'numeric',
            year: isThisYear ? undefined : 'numeric'
        };

        // 格式化为 "M月D日" 或 "YYYY-MM-DD"
        if (isThisYear) {
            return `${date.getMonth() + 1}月${date.getDate()}日`;
        }
        return date.toISOString().split('T')[0];
    },

    // [新增] 解析单条数据的标签 (支持 "标签A-标签B" 或 数组格式)
    getItemTags(item) {
        let rawTags = [];

        // 1. 获取原始标签（数组或字符串拆分）
        if (Array.isArray(item.industryL1Array) && item.industryL1Array.length > 0) {
            rawTags = item.industryL1Array;
        } else if (typeof item.industryL1 === 'string') {
            // 支持中英文逗号、连字符、斜杠分割
            rawTags = item.industryL1.split(/[-,\uff0c/]、/).map(s => s.trim()).filter(Boolean);
        }
        return rawTags.map(tag => {
            const upperTag = tag.toUpperCase();

            // 规则：如果标签是 ASR 或 语音识别，统一归为 "语音识别（ASR）"
            if (upperTag === 'ASR' || tag === '语音识别') {
                return '语音识别（ASR）';
            }

            return tag;
        });
    },

    // 生成徽章 HTML
    createBadge(text, colorKey = "default") {
        if (!text) return '';
        const className = CONFIG.badgeColors[colorKey] || CONFIG.badgeColors.default;
        return `<span class="px-2.5 py-0.5 rounded-full text-xs font-medium border ${className}">${text}</span>`;
    },

    // 生成 URL 列表 HTML
    createUrlList(urls) {
        if (!urls || !Array.isArray(urls) || urls.length === 0) return '';

        return urls.map(url => `
            <a href="${url}" target="_blank" rel="noopener noreferrer"
               class="inline-flex items-center text-xs text-blue-600 hover:text-blue-800 hover:underline transition-colors bg-blue-50 px-2 py-1 rounded border border-blue-100 group">
                <i class="fas fa-external-link-alt text-xs mr-1 group-hover:scale-110 transition-transform"></i>
                来源
            </a>
        `).join('');
    },

    // [新增] Toast 提示函数
    showToast(message, type = 'success') {
        const existingToast = document.getElementById('market-toast');
        if (existingToast) existingToast.remove();

        const toast = document.createElement('div');
        toast.id = 'market-toast';
        const colors = type === 'success'
            ? 'bg-green-50 text-green-700 border-green-200'
            : 'bg-red-50 text-red-700 border-red-200';
        const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';

        toast.className = `fixed top-20 right-5 z-[100] flex items-center gap-2 px-4 py-3 rounded-lg border shadow-lg transform transition-all duration-300 translate-y-[-20px] opacity-0 ${colors}`;
        toast.innerHTML = `<i class="fas ${icon}"></i> <span class="text-sm font-medium">${message}</span>`;

        document.body.appendChild(toast);

        // 动画进入
        requestAnimationFrame(() => {
            toast.classList.remove('translate-y-[-20px]', 'opacity-0');
        });

        // 3秒后移除
        setTimeout(() => {
            toast.classList.add('opacity-0', 'translate-y-[-20px]');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
};


/**
 * ==========================================
 * 3. API 服务 (API Service)
 * ==========================================
 */
const API = {
    async request(endpoint, options = {}) {
        const url = `${CONFIG.api.baseUrl}${endpoint}`;
        const config = {
            headers: { 'Content-Type': 'application/json' },
            timeout: CONFIG.api.timeout,
            ...options
        };

        let attempts = 0;
        while (attempts < CONFIG.api.retryAttempts) {
            try {
                const response = await fetch(url, config);
                if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                return await response.json();
            } catch (error) {
                attempts++;
                console.warn(`API request failed (attempt ${attempts}/${CONFIG.api.retryAttempts}):`, error);
                if (attempts >= CONFIG.api.retryAttempts) throw error;
                await new Promise(resolve => setTimeout(resolve, 1000 * attempts));
            }
        }
    },

    async get(endpoint) { return this.request(endpoint, { method: 'GET' }); }
};

/**
 * ==========================================
 * 4. 状态管理 (State Management)
 * ==========================================
 */
const State = {
    data: [],
    viewMode: 'dashboard',
    selectedCategory: null,
    competitorFilter: "ALL",
    industryFilter: ["ALL"],
    activeNav: 'focus',
    isFilterOpen: false,
    timelinePageSize: 20,
    timelineCurrentCount: 50,
    reportCompetitorFilter: ["ALL"],
    reportDirectionFilter: ["ALL"],
    reportData: []
};

/**
 * ==========================================
 * 4.5 筛选器组件逻辑 (Filter Component) - 修复版
 * ==========================================
 */
const FilterManager = {
    // 配置定义
    configs: {
        // 1. 竞品筛选 (用于竞品动态页)
        'competitor': {
            stateKey: 'competitorFilter',
            dataKey: 'company',
            placeholder: '全部竞品',
            searchPlaceholder: '搜竞品...',
            priorityList: ['字节', '阿里', '百度', '腾讯', '阶跃星辰', 'OpenAI', 'Google', 'ElevenLabs', '微软', 'Hume.ai'],
            renderFn: () => Render.competitorTimeline(true) // 专用回调
        },
        // 2. 方向筛选 (用于竞品动态页)
        'industry': {
            stateKey: 'industryFilter',
            staticData: true,
            placeholder: '全部方向',
            searchPlaceholder: '搜方向...',
            renderFn: () => Render.competitorTimeline(true)
        },
        // 3. [新增] 全景概览筛选 (用于全景概览页)
        'overview': {
            stateKey: 'overviewFilter',
            staticData: true,
            placeholder: '全部方向',
            searchPlaceholder: '筛选方向...',
            renderFn: () => Render.categoryOverview()
        },
        // 【新增】技术报告 - 竞品筛选
        'reportCompetitor': {
            stateKey: 'reportCompetitorFilter',
            placeholder: '全部竞品',
            searchPlaceholder: '搜竞品...',
            priorityList: ['字节', '阿里', '百度', '腾讯', '阶跃星辰', 'OpenAI', 'Google', 'ElevenLabs', '微软', 'Hume.ai'],
            renderFn: () => Render.reportTimeline(),
            getValues: () => [...new Set((State.reportData || []).map(d => d.company).filter(Boolean))]
        },
        // 【新增】技术报告 - 方向筛选
        'reportDirection': {
            stateKey: 'reportDirectionFilter',
            placeholder: '全部方向',
            searchPlaceholder: '搜方向...',
            priorityKeyword: '语音',
            renderFn: () => Render.reportTimeline(),
            getValues: () => {
                let tags = new Set();
                (State.reportData || []).forEach(item => {
                    let dirs = Array.isArray(item.direction) ? item.direction : (item.direction ? item.direction.split(/[,，、]/) : []);
                    dirs.forEach(d => { if(d.trim()) tags.add(d.trim()); });
                });
                return Array.from(tags);
            }
        }
    },

    // 初始化入口
    init() {
        this.setupFilter('industry');
        this.setupFilter('competitor');
        // 'overview' 的初始化由 Render.categoryOverview 触发，因为它可能被销毁重绘
    },

    // 通用设置函数
    setupFilter(type) {
        // 尝试获取容器（兼容两种情况：有的可能是 <select>，有的可能是 <div>）
        let targetElement = document.getElementById(`${type}-filter`);

        // 如果找不到 id="xxx-filter"，则无需初始化
        if (!targetElement) return;

        // 1. 如果是原生 Select，隐藏它
        if (targetElement.tagName === 'SELECT') {
            targetElement.style.display = 'none';
        }

        // 2. 检查 DOM 是否已存在
        const wrapperId = `custom-${type}-wrapper`;
        if (document.getElementById(wrapperId)) return;

        // 3. 创建 DOM
        this.createDOM(targetElement, type);

        // 4. 绑定事件
        this.bindEvents(type);

        // 5. 初始渲染列表
        this.renderList(type);
        this.updateButtonText(type);
    },

    // 创建 DOM (保持不变，仅 z-index 微调)
    createDOM(targetElement, type) {
        const config = this.configs[type];
        const wrapper = document.createElement('div');
        wrapper.id = `custom-${type}-wrapper`;

        // 样式调整：确保全景概览的筛选器层级正确
        const zIndex = type === 'competitor' ? 'z-30' : 'z-20';
        wrapper.className = `relative w-full inline-block text-left ${zIndex} mb-0`;

        wrapper.innerHTML = `
            <button type="button" id="custom-${type}-btn"
                class="inline-flex justify-between w-full rounded-md border border-gray-300 shadow-sm px-3 py-2 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors items-center">
                <span id="custom-${type}-text" class="truncate select-none max-w-[180px] text-left">${config.placeholder}</span>
                <i class="fas fa-chevron-down ml-2 h-4 w-4 text-gray-400"></i>
            </button>

            <div id="custom-${type}-panel" class="dropdown-panel hidden origin-top-right absolute right-0 mt-1 w-full rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none max-h-[400px] flex flex-col z-50">
                <div class="p-2 border-b border-gray-100 bg-gray-50 rounded-t-md">
                    <div class="relative">
                        <i class="fas fa-search absolute left-3 top-2.5 text-gray-400 text-xs"></i>
                        <input type="text" id="custom-${type}-search" placeholder="${config.searchPlaceholder}"
                            class="w-full pl-8 pr-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none">
                    </div>
                </div>
                <div class="overflow-y-auto flex-1 p-1 max-h-[250px]" id="custom-${type}-list"></div>
                <div class="p-2 border-t border-gray-100 bg-gray-50 rounded-b-md flex justify-between items-center">
                     <div class="flex gap-1">
                        <button id="custom-${type}-select-all" class="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 hover:bg-blue-50 rounded">全选</button>
                        <button id="custom-${type}-clear" class="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 hover:bg-gray-100 rounded">重置</button>
                     </div>
                     <button id="custom-${type}-confirm" class="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 shadow-sm">确定</button>
                </div>
            </div>
        `;

        // 插入到目标元素内部或后面
        if (targetElement.tagName === 'DIV') {
            targetElement.appendChild(wrapper);
        } else {
            targetElement.parentNode.insertBefore(wrapper, targetElement);
        }
    },

    // 绑定事件 (已支持通用回调)
    bindEvents(type) {
        const config = this.configs[type]; // 获取配置
        const btn = document.getElementById(`custom-${type}-btn`);
        const panel = document.getElementById(`custom-${type}-panel`);
        const searchInput = document.getElementById(`custom-${type}-search`);
        const listContainer = document.getElementById(`custom-${type}-list`);
        const confirmBtn = document.getElementById(`custom-${type}-confirm`);
        const clearBtn = document.getElementById(`custom-${type}-clear`);
        const selectAllBtn = document.getElementById(`custom-${type}-select-all`);

        // 1. 切换显示
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isHidden = panel.classList.contains('hidden');
            document.querySelectorAll('.dropdown-panel').forEach(el => {
                if(el.id !== panel.id) el.classList.add('hidden');
            });

            if (isHidden) {
                panel.classList.remove('hidden');
                setTimeout(() => searchInput.focus(), 100);
            } else {
                panel.classList.add('hidden');
            }
        });

        panel.addEventListener('click', e => e.stopPropagation());

        document.addEventListener('click', () => {
            if (!panel.classList.contains('hidden')) panel.classList.add('hidden');
        });

        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            listContainer.querySelectorAll('.filter-item').forEach(item => {
                const text = item.getAttribute('data-name');
                item.style.display = text.includes(term) ? 'flex' : 'none';
            });
        });

        // 4. 勾选
        listContainer.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                this.handleSelection(type, e.target.value, e.target.checked);
            }
        });

        // 5. 全选逻辑
        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', () => {
                const visibleInputs = Array.from(listContainer.querySelectorAll('.filter-item'))
                    .filter(item => item.style.display !== 'none')
                    .map(item => item.querySelector('input'));

                const valuesToSelect = visibleInputs
                    .map(input => input.value)
                    .filter(val => val !== "ALL");

                if (valuesToSelect.length === 0) return;

                const stateKey = config.stateKey;
                let currentFilter = State[stateKey] || ["ALL"]; // 默认防空

                if (currentFilter.includes("ALL")) currentFilter = [];

                const newFilterSet = new Set([...currentFilter, ...valuesToSelect]);
                State[stateKey] = Array.from(newFilterSet);

                this.renderList(type);
                this.updateButtonText(type);

                // [修改] 调用配置的回调函数
                if (config.renderFn) config.renderFn();
            });
        }

        // 6. 按钮操作
        confirmBtn.addEventListener('click', () => panel.classList.add('hidden'));

        clearBtn.addEventListener('click', () => {
            State[config.stateKey] = ["ALL"];
            if (type !== 'overview') State.timelineCurrentCount = State.timelinePageSize;

            searchInput.value = '';
            listContainer.querySelectorAll('.filter-item').forEach(item => item.style.display = 'flex');

            this.renderList(type);
            this.updateButtonText(type);

            // [修改] 调用配置的回调函数
            if (config.renderFn) config.renderFn();
        });
    },

    // 处理选择
    handleSelection(type, value, isChecked) {
        const config = this.configs[type];
        const stateKey = config.stateKey;
        let currentFilter = State[stateKey] || ["ALL"]; // 默认防空

        if (value === "ALL") {
            State[stateKey] = ["ALL"];
        } else {
            if (currentFilter.includes("ALL")) currentFilter = [];

            if (isChecked) {
                if (!currentFilter.includes(value)) currentFilter.push(value);
            } else {
                currentFilter = currentFilter.filter(v => v !== value);
            }

            if (currentFilter.length === 0) currentFilter = ["ALL"];
            State[stateKey] = currentFilter;
        }

        if (type !== 'overview') State.timelineCurrentCount = State.timelinePageSize;

        this.renderList(type);
        this.updateButtonText(type);

        // [修改] 调用配置的回调函数
        if (config.renderFn) config.renderFn();
    },

    // 渲染列表 (支持 staticData)
    renderList(type) {
        const config = this.configs[type];
        const listContainer = document.getElementById(`custom-${type}-list`);
        if (!listContainer) return;

        let uniqueValues = [];

        // [修改] 数据源判断
        if (config.staticData) {
            // 如果配置了静态数据（如全景概览），直接使用 CONFIG.categoryOrder
            uniqueValues = [...CONFIG.categoryOrder].filter(c => c !== '其他');
            uniqueValues.push('其他'); // 确保其他在最后
        }
        else if (typeof config.getValues === 'function') {
            uniqueValues = config.getValues();
            uniqueValues.sort((a, b) => a.localeCompare(b, 'zh-CN'));
        }
        else {
            // 否则从 State.data 动态提取
            const rawValues = State.data.map(d => d[config.dataKey]).filter(Boolean);
            uniqueValues = [...new Set(rawValues)];

            // 排序逻辑
            uniqueValues.sort((a, b) => {
                if (type === 'competitor') {
                    const wA = this.getCompetitorWeight(a);
                    const wB = this.getCompetitorWeight(b);
                    if (wA !== wB) return wA - wB;
                }
                const kw = config.priorityKeyword;
                if (kw) {
                    const hasKwA = a.includes(kw);
                    const hasKwB = b.includes(kw);
                    if (hasKwA && !hasKwB) return -1;
                    if (!hasKwA && hasKwB) return 1;
                }
                return a.localeCompare(b, 'zh-CN');
            });
        }

        const currentFilter = State[config.stateKey] || ["ALL"];
        const isAllSelected = currentFilter.includes("ALL");

        let html = `
            <label class="filter-item flex items-center px-4 py-2 hover:bg-blue-50 cursor-pointer rounded-sm select-none" data-name="全部">
                <input type="checkbox" value="ALL" ${isAllSelected ? 'checked' : ''}
                    class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded transition duration-150 ease-in-out">
                <span class="ml-3 block text-sm font-medium ${isAllSelected ? 'text-blue-700' : 'text-gray-700'}">
                    ${config.placeholder}
                </span>
            </label>
            <div class="border-t border-gray-100 my-1"></div>
        `;

        html += uniqueValues.map(val => {
            const isSelected = currentFilter.includes(val);
            // 对于全景概览，不高亮；对于动态页，高亮语音
            const isHighlight = (type === 'industry' && val.includes(config.priorityKeyword));
            const extraClass = isHighlight ? 'bg-orange-50/50' : '';

            return `
                <label class="filter-item flex items-center px-4 py-2 hover:bg-blue-50 cursor-pointer rounded-sm select-none transition-colors ${extraClass}" data-name="${val.toLowerCase()}">
                    <input type="checkbox" value="${val}" ${isSelected ? 'checked' : ''}
                        class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded transition duration-150 ease-in-out">
                    <span class="ml-3 block text-sm ${isSelected ? 'text-blue-700 font-medium' : 'text-gray-700'} truncate" title="${val}">
                        ${val}
                        ${isHighlight ? '<i class="fas fa-star text-[10px] text-orange-400 ml-1"></i>' : ''}
                    </span>
                </label>
            `;
        }).join('');

        listContainer.innerHTML = html;
        const searchInput = document.getElementById(`custom-${type}-search`);
        if (searchInput && searchInput.value) searchInput.dispatchEvent(new Event('input'));
    },

    // 更新按钮文字
    updateButtonText(type) {
        const config = this.configs[type];
        const textEl = document.getElementById(`custom-${type}-text`);
        const currentFilter = State[config.stateKey] || ["ALL"];

        if (currentFilter.includes("ALL")) {
            textEl.textContent = config.placeholder;
            textEl.className = "truncate select-none font-medium text-gray-600";
        } else {
            const count = currentFilter.length;
            if (count === 1) {
                textEl.textContent = currentFilter[0];
            } else {
                textEl.textContent = `已选 ${count} 项`;
            }
            textEl.className = "truncate select-none font-bold text-blue-700";
        }
    },

    getCompetitorWeight(name, type = 'competitor') {
        const priorityList = this.configs[type]?.priorityList || this.configs.competitor.priorityList;
        const index = priorityList.findIndex(key => name.includes(key));
        return index === -1 ? 999 : index;
    }
};

//// 暴露给全局以便 HTML onclick 调用
//window.FilterManager = FilterManager;

/**
 * ==========================================
 * 5. 全局 App 对象 - Tab 切换逻辑
 * ==========================================
 */
const App = {
    /**
     * 切换 Tab 标签页
     * @param {string} tabName - 'focus' | 'competitor' | 'overview'
     */
    switchTab(tabName) {
        console.log('Switching to tab:', tabName);
        State.activeNav = tabName;
        window.scrollTo(0, 0);
        const tabs = ['focus', 'competitor', 'overview', 'report'];

        tabs.forEach(tab => {
            const viewEl = document.getElementById(`view-${tab}`);
            const btnEl = document.getElementById(`tab-btn-${tab}`);
            const isSelected = tab === tabName;

            if (isSelected) {
                // 显示视图
                if (viewEl) {
                    viewEl.classList.remove('hidden');
                    viewEl.style.display = 'block';

                    // 触发重绘以重启 CSS 动画
//                    viewEl.classList.remove('animate-fade-in-up');
//                    void viewEl.offsetWidth;
                    viewEl.classList.add('animate-fade-in-up');
                }

                // [优化] 懒加载：如果是切换到竞品动态，且内容为空，才开始第一次渲染
                if (tab === 'competitor') {
                    const container = document.getElementById('timeline-container');
                    // 检查是否已经渲染过（看是否有 timeline-item 类）
                    const hasItems = container && container.querySelector('.timeline-item');

                    if (!hasItems) {
                        // 首次进入，重置计数并渲染
                        State.timelineCurrentCount = State.timelinePageSize;
                        Render.competitorTimeline();
                    }
                }

                if (tab === 'report') {
                    FilterManager.setupFilter('reportCompetitor');
                    FilterManager.setupFilter('reportDirection');
                    Render.reportTimeline();
                }

                // 激活按钮样式
                if (btnEl) {
                    btnEl.className = 'px-6 py-2 rounded-full font-medium flex items-center gap-2 transition-all bg-blue-600 text-white shadow-sm scale-105 transform';
                }
            } else {
                // 隐藏视图
                if (viewEl) {
                    viewEl.classList.add('hidden');
                    viewEl.style.display = 'none';
                }

                // 重置按钮样式
                if (btnEl) {
                    btnEl.className = 'px-6 py-2 rounded-full font-medium flex items-center gap-2 transition-all text-slate-600 hover:bg-slate-200 hover:text-slate-900';
                }
            }
        });

        // 特殊逻辑：从概览详情页切回时，重置为概览列表
        if (tabName === 'overview' && State.viewMode === 'category_detail') {
           handleBackToDashboard();
        }
    }
};

// 暴露给全局 window
window.App = App;

/**
 * ==========================================
 * 6. 渲染逻辑 (Render Logic)
 * ==========================================
 */
const Render = {
    // 渲染所有模块
    all() {
        this.importantVoiceData();
//        this.competitorTimeline();
        this.categoryOverview();

        // 通知父级数据已更新
        CommunicationManager.sendDataUpdated();
    },

    // 1. 渲染: 近两周重点关注
    importantVoiceData() {
        const container = document.getElementById('important-voice-data');
        if (!container) return;

        const twoWeeksAgo = new Date();
        twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

        // 筛选逻辑
        const filteredData = State.data.filter(item => {
            const itemTime = new Date(item.time);
            if (itemTime < twoWeeksAgo) return false;

            const industries = Array.isArray(item.industryL1Array)
                ? item.industryL1Array
                : [item.industryL1];

            // 安全检查：防止 industry 为 null/undefined
            const hasVoice = industries.some(i => i?.includes('语音'));
            return hasVoice && item.isImportant === true;
        })
        .sort((a, b) => new Date(b.time) - new Date(a.time))
        .slice(0, 7);

        if (filteredData.length === 0) {
            container.innerHTML = this._getEmptyStateHTML('近两周无音视频生成重点动态');
            return;
        }

        container.innerHTML = filteredData.map(item => `
            <div class="bg-white border-l-4 border-l-red-500 border border-slate-100 rounded-r-lg p-5 hover:shadow-md transition-all mb-4 relative group">
                <div class="absolute top-0 right-0 bg-red-50 text-red-600 text-[10px] px-2 py-1 rounded-bl-lg font-bold uppercase shadow-sm">Important</div>
                <div class="flex flex-col gap-2">
                    <div class="flex items-center gap-3">
                        <h3 class="font-bold text-lg text-slate-900">${item.company}</h3>
                        <span class="text-sm text-slate-400 flex items-center gap-1">
                            <i class="far fa-clock"></i> ${item.time}
                        </span>
                    </div>

                    <h4 class="text-md font-semibold text-blue-800 group-hover:text-blue-600 transition-colors">${item.subject}</h4>
                    <p class="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">${item.content}</p>

                    <div class="mt-3 flex items-end justify-between gap-4">
                        <div class="flex flex-wrap gap-2">
                             ${(Array.isArray(item.industryL1Array) ? item.industryL1Array : [item.industryL1])
                                .filter(Boolean)
                                .map(ind => Utils.createBadge(ind, "indigo"))
                                .join('')}
                        </div>
                        <div class="flex-shrink-0 flex gap-2">
                            ${Utils.createUrlList(item.urls)}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    },


    // 2. 渲染: 竞品动态
    competitorTimeline(skipFilterRender = false) {
        const container = document.getElementById('timeline-container');
        if (!container) return;

        // 1. 初始化筛选器 UI
        if (!skipFilterRender) {
             FilterManager.init();
        }

        const standardTags = new Set(CONFIG.categoryOrder.filter(c => c !== "其他"));

        // 2. 筛选数据逻辑
        const timelineData = State.data.filter(item => {
            // 2.1 竞品匹配 (保持不变)
            const matchCompetitor = State.competitorFilter.includes("ALL") || State.competitorFilter.includes(item.company);

            // 2.2 方向匹配 (核心修改：对齐全景概览的逻辑)
            let matchIndustry = false;

            if (State.industryFilter.includes("ALL")) {
                matchIndustry = true;
            } else {
                // 获取该数据的标准化标签列表 (处理了 ASR/语音识别 等同义词)
                const itemTags = Utils.getItemTags(item);

                // 情况A：数据标签命中已选的某个标准分类
                const hitSelected = itemTags.some(tag => State.industryFilter.includes(tag));

                // 情况B：如果用户勾选了“其他”，且该数据不属于任何标准分类
                let hitOther = false;
                if (State.industryFilter.includes("其他")) {
                    // 如果该数据的所有标签都不在标准库中，则属于“其他”
                    const hasStandardTag = itemTags.some(tag => standardTags.has(tag));
                    if (!hasStandardTag) {
                        hitOther = true;
                    }
                }

                matchIndustry = hitSelected || hitOther;
            }

            return matchCompetitor && matchIndustry;
        });

        if (timelineData.length === 0) {
            container.innerHTML = this._getEmptyStateHTML('无竞品动态信息');
            return;
        }

        // [核心优化]：只截取当前需要显示的数据量
        // 如果几千条全渲染，页面必卡。这里只取前 State.timelineCurrentCount 条
        const displayData = timelineData.slice(0, State.timelineCurrentCount);
        const hasMore = timelineData.length > State.timelineCurrentCount;
        const remaining = timelineData.length - State.timelineCurrentCount;

        // 渲染列表 (逻辑保持不变)
        const itemsHTML = displayData.map(item => `
            <div class="timeline-item">
                <div class="timeline-dot"></div>
                <div class="timeline-card">
                    <div class="flex justify-between items-start mb-2">
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="font-bold text-indigo-700 text-lg">${item.company}</span>
                            ${item.isImportant ? `<span class="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded font-bold border border-red-200"><i class="fas fa-bolt mr-1"></i>重点</span>` : ''}
                        </div>
                        <span class="text-sm text-slate-500 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100 whitespace-nowrap">${item.time}</span>
                    </div>
                    <h4 class="font-medium text-slate-800 mb-2 text-base">${item.subject}</h4>
                    <p class="text-sm text-slate-600 mb-3 leading-relaxed whitespace-pre-wrap">${item.content}</p>
                    <div class="border-t border-slate-100 pt-3 flex justify-between items-center flex-wrap gap-2">
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="text-slate-400 text-xs min-w-[60px]">所属方向:</span>
                            <div class="flex flex-wrap gap-1">
                                ${Utils.getItemTags(item).map(t => Utils.createBadge(t, "indigo")).join('')}
                            </div>
                        </div>

                        <div class="flex-shrink-0">
                            ${Utils.createUrlList(item.urls)}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');

        // [新增] 加载更多按钮
        let loadMoreHTML = '';
        if (hasMore) {
            loadMoreHTML = `
                <div class="pl-10 pb-8 pt-2">
                    <button onclick="Render.loadMoreTimeline()"
                        class="w-full py-3 bg-white border border-blue-200 text-blue-600 rounded-xl hover:bg-blue-50 transition-colors shadow-sm text-sm font-semibold flex items-center justify-center gap-2 group">
                        <span>加载更多历史动态 (${remaining}条)</span>
                        <i class="fas fa-angle-down transform group-hover:translate-y-1 transition-transform"></i>
                    </button>
                </div>
            `;
        }

        const verticalLine = `<div class="timeline-vertical-line"></div>`;
        container.innerHTML = verticalLine + itemsHTML + loadMoreHTML;
    },

    // [新增] 加载更多点击事件
    loadMoreTimeline() {
        // 增加显示数量
        State.timelineCurrentCount += State.timelinePageSize;
        // 重新渲染 (传入 true 跳过筛选器重绘，提升性能)
        this.competitorTimeline(true);
    },

    // 3. 渲染: 全景概览 (列表)
    categoryOverview() {
        const container = document.getElementById('category-overview');
        if (!container) return;

        // 1. 初始化状态 (默认全选)
        if (!State.overviewFilter) State.overviewFilter = ["ALL"];

        // 2. 数据准备
        const categoryMap = {};
        CONFIG.categoryOrder.forEach(cat => categoryMap[cat] = []);
        const standardTags = new Set(CONFIG.categoryOrder.filter(c => c !== "其他"));

        State.data.forEach(item => {
            const itemTags = Utils.getItemTags(item);
            let isMatched = false;
            itemTags.forEach(tag => {
                if (standardTags.has(tag)) {
                    categoryMap[tag].push(item);
                    isMatched = true;
                }
            });
            if (!isMatched) categoryMap["其他"].push(item);
        });

        this._currentCategoryMap = categoryMap;

        // 3. 初始化 DOM 结构 (如果网格容器不存在)
        // 注意：筛选器容器 #overview-filter 已经在 HTML 中存在，这里只需初始化功能
        if (!container.querySelector('#overview-grid-container')) {
            // 仅插入网格容器
            container.innerHTML = `
                <div id="overview-grid-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"></div>
            `;

            // 启动筛选器功能 (它会自动找到 Header 里的 #overview-filter 并挂载)
            FilterManager.setupFilter('overview');
        }

        // 4. 渲染网格内容
        this._renderOverviewGrid();
    },

    // 辅助方法：渲染网格 (使用 FilterManager 的状态)
    _renderOverviewGrid() {
        const gridContainer = document.getElementById('overview-grid-container');
        if (!gridContainer || !this._currentCategoryMap) return;

        const currentFilter = State.overviewFilter || ["ALL"];
        const isAll = currentFilter.includes("ALL");

        // 筛选逻辑：基于 categoryOrder 过滤
        // 如果是全选，显示所有有数据的分类
        // 如果不是全选，只显示被勾选的分类 (且有数据的)
        const displayCategories = CONFIG.categoryOrder.filter(cat => {
            const hasData = this._currentCategoryMap[cat].length > 0;
            const isSelected = isAll || currentFilter.includes(cat);
            return hasData && isSelected;
        });

        if (displayCategories.length === 0) {
            gridContainer.innerHTML = this._getEmptyStateHTML('暂无匹配的方向数据');
            return;
        }

        gridContainer.innerHTML = displayCategories.map(cat => {
            const items = this._currentCategoryMap[cat];
            const displayItems = items.slice(0, 3);

            return `
            <div class="border border-slate-200 rounded-xl bg-white overflow-hidden hover:shadow-md transition-all flex flex-col h-full animate-fade-in-up">
                <div class="bg-slate-50/80 px-4 py-3 border-b border-slate-100 flex justify-between items-center group-hover:bg-blue-50/30 transition-colors">
                    <h3 class="font-bold text-slate-800">${cat}</h3>
                    <span class="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-mono">${items.length}条</span>
                </div>
                <div class="divide-y divide-slate-50 flex-1">
                    ${displayItems.map((item, index) => {
                        const itemId = item.urls;

                        // 如果没有 id，我们无法准确跳转，只能回退到只打开详情页
                        const clickAction = itemId
                            ? `handleJumpToItem('${cat}', '${itemId}')`
                            : `handleViewCategoryDetail('${cat}')`;

                        return `
                        <div class="p-3 transition-colors hover:bg-slate-50 cursor-pointer" onclick="${clickAction}">
                            <div class="flex justify-between text-xs text-slate-400 mb-1">
                                <span class="font-medium text-slate-500 truncate max-w-[60%]">${item.company}</span>
                                <span>${Utils.formatDate(item.time)}</span>
                            </div>

                            <div class="text-sm text-slate-700 line-clamp-1 group-hover:text-blue-700 font-medium"
                               title="点击查看详情定位">
                               ${item.subject}
                            </div>
                        </div>
                        `;
                    }).join('')}
                </div>
                <button onclick="handleViewCategoryDetail('${cat}')"
                        class="w-full py-2.5 text-sm text-blue-600 bg-white hover:bg-blue-50 border-t border-slate-100 transition-colors font-medium flex items-center justify-center gap-1">
                    查看详情 <i class="fas fa-chevron-right text-xs transform group-hover:translate-x-1 transition-transform"></i>
                </button>
            </div>`;
        }).join('');
    },

    // 4. 渲染: 概览详情页
    categoryDetail() {
        let items = [];
        const targetCat = State.selectedCategory;
        const standardTags = new Set(CONFIG.categoryOrder.filter(c => c !== "其他"));

        // ... (筛选逻辑保持不变) ...
        if (targetCat === "其他") {
            items = State.data.filter(d => {
                const tags = Utils.getItemTags(d);
                return !tags.some(tag => standardTags.has(tag));
            });
        } else {
            items = State.data.filter(d => {
                const tags = Utils.getItemTags(d);
                return tags.includes(targetCat);
            });
        }

        // ... (Header UI 更新逻辑保持不变) ...
        const container = document.getElementById('category-data');
        const titleEl = document.getElementById('category-title');
        const countEl = document.getElementById('category-count');
        const badgeEl = document.getElementById('category-badge');

        if (titleEl) titleEl.textContent = `${targetCat} 详情`;
        if (countEl) countEl.textContent = `共 ${items.length} 条记录`;
        if (badgeEl) badgeEl.textContent = targetCat;

        if (!container) return;
        if (items.length === 0) {
            container.innerHTML = this._getEmptyStateHTML('暂无详细数据');
            return;
        }

        // --- 渲染列表 (核心修改：增加 div id) ---
        container.innerHTML = items.map((item, index) => {

            const itemId = item.urls;

            return `
            <div id="detail-${itemId}" class="p-6 hover:bg-slate-50 transition-all duration-1000 group border-b border-slate-100 last:border-0 scroll-mt-20">
                <div class="flex justify-between mb-3 items-start">
                    <div class="flex items-center gap-3">
                        <h3 class="font-bold text-lg text-slate-900">${item.company}</h3>
                        ${item.isImportant ? `<span class="px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-700 border border-red-200">重点</span>` : ''}
                    </div>
                    <span class="text-sm text-slate-500 font-mono flex items-center gap-1"><i class="far fa-clock"></i> ${item.time}</span>
                </div>

                <h4 class="text-blue-700 font-medium mb-3 text-base">${item.subject}</h4>

                <div class="bg-slate-50 p-4 rounded-lg border border-slate-200 mb-4">
                    <p class="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">${item.content}</p>
                </div>

                <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mt-4 pt-2 border-t border-slate-100/50">
                    <div class="space-y-2 text-sm text-slate-600">
                        <div class="flex items-center gap-2">
                            <span class="text-slate-400 min-w-[60px]">所属方向:</span>
                            <div class="flex flex-wrap gap-1">
                                ${Utils.getItemTags(item).map(t => Utils.createBadge(t, "indigo")).join('')}
                            </div>
                        </div>
                        ${item.industryL2 && item.industryL2 !== '-' ? `
                            <div class="flex items-center gap-2">
                                <span class="text-slate-400 min-w-[60px]">二级类别:</span>
                                <span class="font-medium bg-slate-100 px-2 py-0.5 rounded text-slate-700 text-xs">${item.industryL2}</span>
                            </div>
                        ` : ''}
                    </div>

                    <div class="flex items-center gap-2 self-start md:self-end">
                        <div class="flex flex-wrap gap-2">
                            ${Utils.createUrlList(item.urls)}
                        </div>
                    </div>
                </div>
            </div>
        `;
        }).join('');
    },

    // 5.技术体验报告时间轴
    reportTimeline() {
        const container = document.getElementById('report-timeline-container');
        if (!container) return;

        const reportData = State.reportData || [];
        const timeFilterVal = document.getElementById('report-time-filter')?.value;
        const compFilter = State.reportCompetitorFilter || ["ALL"];
        const dirFilter = State.reportDirectionFilter || ["ALL"];

        const filteredData = reportData.filter(item => {
            let matchTime = true;
            if (timeFilterVal) {
                const formattedTime = timeFilterVal.replace('-', '.', '、');
                matchTime = item.time && item.time.includes(formattedTime);
            }
            let matchComp = true;
            if (!compFilter.includes("ALL")) {
                matchComp = compFilter.includes(item.company);
            }
            let matchDir = true;
            if (!dirFilter.includes("ALL")) {
                let dirs = Array.isArray(item.direction) ? item.direction : (item.direction ? item.direction.split(/[,，、]/) : []);
                dirs = dirs.map(d => d.trim());
                matchDir = dirs.some(d => dirFilter.includes(d));
            }
            return matchTime && matchComp && matchDir;
        });

        if (filteredData.length === 0) {
            container.innerHTML = this._getEmptyStateHTML('暂无符合条件的技术体验报告');
            return;
        }

        // 【重点修复】：卡片内部结构 1:1 对齐“竞品动态”
        const itemsHTML = filteredData.map(item => {
            let directions = [];
            if (Array.isArray(item.direction)) directions = item.direction;
            else if (item.direction) directions = item.direction.split(/[,，、]/);

            return `
            <div class="timeline-item">
                <div class="timeline-dot" style="border-color: #3b82f6;"></div>
                <div class="timeline-card">
                    <div class="flex justify-between items-start mb-2">
                        <h4 class="font-bold text-slate-800 text-base">${item.reportName || '-'}</h4>
                        <span class="text-sm text-slate-500 font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100 whitespace-nowrap">${item.time || '未知'}</span>
                    </div>

                    <div class="border-t border-slate-100 pt-3 mt-3 flex justify-between items-center flex-wrap gap-2">
                        <div class="flex items-center gap-2 flex-wrap">
                            ${item.company ? `<span class="px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-600 border border-blue-100">竞品: ${item.company}</span>` : ''}
                            ${item.product ? `<span class="px-2 py-0.5 rounded text-xs font-medium bg-orange-50 text-orange-600 border border-orange-100">产品: ${item.product}</span>` : ''}
                            ${item.version && item.version !== '-' ? `<span class="px-2 py-0.5 rounded text-xs font-medium bg-indigo-50 text-indigo-600 border border-indigo-100">版本: ${item.version}</span>` : ''}
                            ${directions.map(d => `<span class="px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-600 border border-emerald-100">方向: ${d.trim()}</span>`).join('')}
                        </div>

                        <div class="flex-shrink-0">
                            ${item.url ? `
                                <a href="${item.url}" target="_blank" rel="noopener noreferrer"
                                   class="inline-flex items-center text-xs text-blue-600 hover:text-blue-800 hover:underline transition-colors bg-blue-50 px-2 py-1 rounded border border-blue-100 group">
                                    <i class="fas fa-external-link-alt text-xs mr-1 group-hover:scale-110 transition-transform"></i>
                                    报告链接
                                </a>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
            `;
        }).join('');

        // 确保垂直线被正确渲染
        const verticalLine = `<div class="timeline-vertical-line"></div>`;
        container.innerHTML = verticalLine + itemsHTML;
    },
    // 内部辅助：空状态 HTML
    _getEmptyStateHTML(message) {
        return `
            <div class="text-center py-12 flex flex-col items-center justify-center text-gray-400 bg-slate-50/50 rounded-lg border border-dashed border-gray-200 col-span-full">
                <i class="fas fa-inbox text-4xl mb-3 text-slate-300"></i>
                <p class="text-sm font-medium">${message}</p>
            </div>
        `;
    }
};

/**
 * ==========================================
 * 7. 通信管理器 (Communication Manager)
 * ==========================================
 * 整合了所有的跨窗口通信逻辑
 */
const CommunicationManager = {
    init() {
        window.addEventListener('message', this.handleParentMessage.bind(this));
        this.sendReadyMessage();
    },

    handleParentMessage(event) {
        const { type, data, source } = event.data;
        // 安全检查：只处理来自特定源的消息（如果需要）
        // 这里假设 'voice-app' 是父级源的标识，如果不是请修改
        if (source !== 'voice-app') return;

        console.log('PostMessage received:', type);

        switch (type) {
            case 'MARKET_INIT':
                console.log('Parent initialized market with:', data);
                break;
            case 'REFRESH_DATA':
                initializeApp();
                break;
            case 'UPLOAD_DATA':
                this.handleDataUpload(data);
                break;
            case 'EXPORT_DATA':
                this.exportData();
                break;
        }
    },

    handleDataUpload(data) {
        if (data && Array.isArray(data) && data.length > 0) {
            State.data = data;
            Render.all();
            this.sendDataUpdated();
        }
    },

    // --- 发送消息给父级 ---

    _post(type, data = {}) {
        if (window.parent && window.parent !== window) {
            window.parent.postMessage({
                type,
                source: 'market-app',
                data
            }, '*');
        }
    },

    sendReadyMessage() {
        this._post('MARKET_READY', { initialized: true, version: '2.0.0' });
    },

    sendDataUpdated() {
        this._post('DATA_UPDATED', {
            records: State.data.length,
            lastUpdate: new Date().toISOString(),
            stats: this.calculateStats()
        });
    },

    sendStats(stats) {
        this._post('MARKET_STATS', stats);
    },

    sendError(errorMsg) {
        console.error(errorMsg);
        this._post('ERROR', { message: errorMsg });
    },

    // --- 业务逻辑 ---

    calculateStats() {
        return {
            totalRecords: State.data.length,
            companies: [...new Set(State.data.map(d => d.company))].length,
            categories: [...new Set(State.data.map(d => d.industryL1))].length,
            lastUpdate: new Date().toISOString(),
            importantItems: State.data.filter(d => d.isImportant).length
        };
    },

    exportData() {
        const exportData = {
            timestamp: new Date().toISOString(),
            data: State.data,
            stats: this.calculateStats()
        };
        const filename = `market-data-${new Date().toISOString().split('T')[0]}.json`;

        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
        const anchor = document.createElement('a');
        anchor.setAttribute("href", dataStr);
        anchor.setAttribute("download", filename);
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();

        console.log('Data exported');
    }
};

/**
 * ==========================================
 * 8. 事件处理与初始化 (Events & Init)
 * ==========================================
 */

// 竞品筛选变更
function handleCompetitorFilterChange(e) {
    State.competitorFilter = e.target.value;
    Render.competitorTimeline();
}

// 返回仪表盘
function handleBackToDashboard() {
    document.getElementById('category-detail').classList.add('hidden');
    document.getElementById('overview-main-container').classList.remove('hidden');
    State.viewMode = 'dashboard';
    State.selectedCategory = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 查看详情
function handleViewCategoryDetail(category) {
    State.selectedCategory = category;
    State.viewMode = 'category_detail';

    document.getElementById('overview-main-container').classList.add('hidden');
    document.getElementById('category-detail').classList.remove('hidden');

    Render.categoryDetail();
    // 自动滚动到顶部
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
// 暴露给 HTML 调用
window.handleViewCategoryDetail = handleViewCategoryDetail;

// 更新最后更新时间
async function updateLastUpdateTime() {
    try {
        const res = await API.get(CONFIG.api.endpoints.getLastUpdateTime);
        if (res && res.last_update) {
            const el = document.getElementById('last-update-time');
            if (el) {
                // 使用更友好的格式
                const date = new Date(res.last_update);
                el.textContent = date.toLocaleString('zh-CN', {
                    month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
                });
            }
        }
    } catch (e) {
        console.error("Failed to update time:", e);
    }
}

// 主初始化函数
async function initializeApp() {
    const loadingContainer = document.getElementById('important-voice-data');
    try {
        console.log("App: Initializing...");

        // 获取数据
        State.data = await API.get(CONFIG.api.endpoints.getAllData);
        console.log(`App: Loaded ${State.data.length} records.`);
        State.reportData = await API.get(CONFIG.api.endpoints.getReports);
        // 渲染页面
        Render.all();

        // 发送统计
        CommunicationManager.sendStats(CommunicationManager.calculateStats());

        // 确保默认 Tab 显示 (使用 requestAnimationFrame 代替 setTimeout，更流畅)
        requestAnimationFrame(() => {
            App.switchTab('focus');
        });

    } catch (error) {
        console.error('App: Init Failed:', error);
        CommunicationManager.sendError(error.message);

        if (loadingContainer) {
            loadingContainer.innerHTML = `
                <div class="text-red-500 text-center p-8 bg-red-50 rounded-lg border border-red-100">
                    <i class="fas fa-exclamation-triangle text-2xl mb-2"></i>
                    <p>数据加载失败: ${error.message}</p>
                    <button onclick="initializeApp()" class="mt-4 text-sm text-red-700 underline hover:text-red-900">点击重试</button>
                </div>`;
        }
    }
}

// DOM 加载完成
document.addEventListener('DOMContentLoaded', async function () {
    // 1. 设置日期显示
    const dateEl = document.getElementById('update-date');
    if (dateEl) dateEl.textContent = new Date().toLocaleDateString();

    // 2. 绑定返回按钮事件
    const backBtn = document.getElementById('back-to-dashboard');
    if (backBtn) backBtn.addEventListener('click', handleBackToDashboard);

    // 3. 启动跨窗口通信
    CommunicationManager.init();

    // 4. 第一步：先快速加载现有数据（让用户立刻看到内容）
    await initializeApp();
    updateLastUpdateTime();

    // 5. 第二步：自动触发同步（让按钮转圈，后台拉取最新数据）
    // 检查函数是否存在，避免报错
    if (typeof handleManualRefresh === 'function') {
        console.log("Auto-sync: Triggering data refresh on page load...");
        // 这里不需要 await，让它在后台运行即可，不阻塞页面交互
        handleManualRefresh();
    }
});


/**
 * [新增] 手动刷新数据逻辑
 */
async function handleManualRefresh() {
    const btn = document.getElementById('refresh-data-btn');
    const icon = document.getElementById('refresh-icon');
    const btnText = btn.querySelector('span');

    // 1. 锁定按钮状态
    if (btn.disabled) return;
    btn.disabled = true;
    btn.classList.add('opacity-75', 'cursor-not-allowed');
    icon.classList.remove('group-hover:rotate-180'); // 移除 hover 动画
    icon.classList.add('fa-spin'); // 添加旋转动画
    btnText.textContent = '同步中...';

    try {
        console.log("App: Starting manual data refresh...");

        // 2. 调用后端刷新接口 (注意这里是 POST 请求)
        const response = await API.request(CONFIG.api.endpoints.refreshData, {
            method: 'POST'
        });

        if (response.success) {
            Utils.showToast(`同步成功！`);

            // 3. 重新加载应用数据
            await initializeApp();

            // 更新最后更新时间
            updateLastUpdateTime();
        } else {
            throw new Error(response.error || '未知错误');
        }

    } catch (error) {
        console.error("Refresh failed:", error);
        Utils.showToast(`同步失败: ${error.message}`, 'error');
    } finally {
        // 4. 恢复按钮状态
        btn.disabled = false;
        btn.classList.remove('opacity-75', 'cursor-not-allowed');
        icon.classList.remove('fa-spin');
        btnText.textContent = '同步数据';
    }
}

// 暴露给全局以便 HTML 调用
window.handleManualRefresh = handleManualRefresh;



/**
 * [新增] 跳转到指定分类的指定条目并高亮
 * @param {string} category - 分类名称
 * @param {string|number} itemId - 条目的唯一ID
 */
function handleJumpToItem(category, itemId) {
    // 1. 先切换到详情页视图 (这会触发 Render.categoryDetail)
    handleViewCategoryDetail(category);

    // 2. 等待 DOM 渲染完成后，执行滚动和高亮
    // 使用 setTimeout 给浏览器一点时间来完成 DOM 插入
    setTimeout(() => {
        const targetId = `detail-${itemId}`;
        const element = document.getElementById(targetId);

        if (element) {
            // A. 滚动到该元素 (block: 'center' 让它出现在屏幕中间)
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });

            // B. 执行高亮动画 (利用 Tailwind 类)
            // 先添加高亮色
            element.classList.remove('bg-white');
            element.classList.add('bg-blue-100'); // 明显的蓝色背景
            element.classList.add('shadow-xl');
            element.classList.add('shadow-lg');

            // 1.5秒后移除高亮，恢复原样
            setTimeout(() => {
                element.classList.remove('bg-blue-100', 'scale-[1.01]', 'shadow-lg');
                element.classList.add('bg-white');
            }, 1500);
        } else {
            console.warn(`Element with id ${targetId} not found.`);
        }
    }, 100); // 100ms 延迟通常足够
}

// 暴露给全局
window.handleJumpToItem = handleJumpToItem;

