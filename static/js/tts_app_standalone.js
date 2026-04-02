// --- GLOBAL CONFIG & INITIALIZATION ---
const apiKey = "" // API Key for Gemini TTS (left blank for Canvas runtime injection)
const TTS_MODEL = "gemini-2.5-flash-preview-tts";
const COMPETITORS_OPTIONS = ["字节", "阿里", "MinMax", "Geimini", "ChatGPT", "HumeAI"];

let secondaryFieldsData = [];

// --- AUTO API CONFIGURATION ---
const getBaseUrl = () => {
    const protocol = window.location.protocol;
    const host = window.location.host;
    let baseUrl = `${protocol}//${host}`;
    console.log("Auto-detected API base URL:", baseUrl);
    return baseUrl;
};

const API_CONFIG = {
    baseUrl: getBaseUrl(),
    endpoints: {
        getData: '/api/tts-data',
        saveData: '/api/tts-data',
        addItem: '/api/tts-items',
        updateItem: '/api/tts-items',
        deleteItem: '/api/tts-items',
        health: '/api/tts-health',
        checkDuplicate: '/api/tts-check-duplicate'
    },
    headers: {
        'Content-Type': 'application/json'
    }
};

// --- DATA ACCESS LAYER ---
class DataService {
    constructor() {
        this.storageType = 'api';
    }

    // 获取所有数据
    async getAllData() {
        try {
            const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.getData}`);
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            const data = await response.json();
            secondaryFieldsData = data;
            return data;
        } catch (error) {
            console.error('获取数据失败:', error);
            throw error;
        }
    }

    // 保存数据
    async saveData(data) {
        try {
            const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.saveData}`, {
                method: 'POST',
                headers: API_CONFIG.headers,
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            const result = await response.json();
            secondaryFieldsData = result;
            return result;
        } catch (error) {
            console.error('保存数据失败:', error);
            throw error;
        }
    }

    // 添加新记录
    async addItem(item) {
        try {
            const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.addItem}`, {
                method: 'POST',
                headers: API_CONFIG.headers,
                body: JSON.stringify(item)
            });
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            const result = await response.json();
            await this.getAllData();
            return result;
        } catch (error) {
            console.error('添加记录失败:', error);
            throw error;
        }
    }

    // 更新记录
    async updateItem(id, updates) {
        try {
            const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.updateItem}/${id}`, {
                method: 'PUT',
                headers: API_CONFIG.headers,
                body: JSON.stringify(updates)
            });
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            const result = await response.json();
            await this.getAllData();
            return result;
        } catch (error) {
            console.error('更新记录失败:', error);
            throw error;
        }
    }

    // 删除记录
    async deleteItem(id) {
        try {
            const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.deleteItem}/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            await this.getAllData();
            return true;
        } catch (error) {
            console.error('删除记录失败:', error);
            throw error;
        }
    }

    setStorageType(type) {
        this.storageType = type;
    }
}

// 创建全局数据服务实例
const dataService = new DataService();

// TTS Utility functions (PCM to WAV conversion)
const base64ToArrayBuffer = (base64) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
};

const writeString = (view, offset, str) => {
    for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
    }
};

const pcmToWav = (pcm16, sampleRate) => {
    const numChannels = 1;
    const bytesPerSample = 2;
    const blockAlign = numChannels * bytesPerSample;
    const byteRate = sampleRate * blockAlign;
    const dataLength = pcm16.length * bytesPerSample;
    const buffer = new ArrayBuffer(44 + dataLength);
    const view = new DataView(buffer);

    let offset = 0;

    // RIFF chunk
    writeString(view, offset, 'RIFF');
    offset += 4;
    view.setUint32(offset, 36 + dataLength, true);
    offset += 4;
    writeString(view, offset, 'WAVE');
    offset += 4;

    // FMT sub-chunk
    writeString(view, offset, 'fmt ');
    offset += 4;
    view.setUint32(offset, 16, true);
    offset += 4;
    view.setUint16(offset, 1, true);
    offset += 2;
    view.setUint16(offset, numChannels, true);
    offset += 2;
    view.setUint32(offset, sampleRate, true);
    offset += 4;
    view.setUint32(offset, byteRate, true);
    offset += 4;
    view.setUint16(offset, blockAlign, true);
    offset += 2;
    view.setUint16(offset, 16, true);
    offset += 2;

    // DATA sub-chunk
    writeString(view, offset, 'data');
    offset += 4;
    view.setUint32(offset, dataLength, true);
    offset += 4;

    // Write PCM data (Int16, Little Endian)
    for (let i = 0; i < pcm16.length; i++) {
        view.setInt16(offset + i * 2, pcm16[i], true);
    }

    return new Blob([view], {type: 'audio/wav'});
};

// Exponential Backoff for Fetch
const fetchWithRetry = async (url, options, maxRetries = 5) => {
    for (let i = 0; i < maxRetries; i++) {
        try {
            const response = await fetch(url, options);
            if (response.status === 429 && i < maxRetries - 1) {
                const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
                await new Promise(resolve => setTimeout(resolve, delay));
                continue;
            }
            if (!response.ok) {
                const errorBody = await response.json().catch(() => ({}));
                throw new Error(`API call failed with status ${response.status}: ${JSON.stringify(errorBody)}`);
            }
            return response;
        } catch (error) {
            if (i === maxRetries - 1) throw error;
            const delay = Math.pow(2, i) * 1000 + Math.random() * 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
};

// --- TTS API CALL ---
window.playTTS = async (text, fileName, event) => {
    if (!text || text.trim() === '') {
        console.error("TTS text cannot be empty.");
        return;
    }

    const player = document.getElementById('audio-player');
    const container = document.getElementById('audio-player-container');
    const fileNameSpan = document.getElementById('audio-file-name');

    // Find the closest button to show loading state
    const button = event ? event.currentTarget : null;
    let originalText = button ? button.innerHTML : '播放 Demo';
    if (button) button.innerHTML = '生成中...';

    player.pause();
    player.removeAttribute('src');
    container.classList.remove('hidden');
    fileNameSpan.textContent = '生成中...';

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${apiKey}`;
    const payload = {
        contents: [{parts: [{text: text}]}],
        generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
                voiceConfig: {prebuiltVoiceConfig: {voiceName: "Kore"}}
            }
        },
        model: TTS_MODEL
    };

    try {
        const response = await fetchWithRetry(apiUrl, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(payload)
        });

        const result = await response.json();
        const part = result?.candidates?.[0]?.content?.parts?.[0];
        const audioData = part?.inlineData?.data;
        const mimeType = part?.inlineData?.mimeType;

        if (audioData && mimeType && mimeType.startsWith("audio/")) {
            const sampleRateMatch = mimeType.match(/rate=(\d+)/);
            const sampleRate = sampleRateMatch ? parseInt(sampleRateMatch[1], 10) : 16000;

            const pcmData = base64ToArrayBuffer(audioData);
            const pcm16 = new Int16Array(pcmData);
            const wavBlob = pcmToWav(pcm16, sampleRate);
            const audioUrl = URL.createObjectURL(wavBlob);

            player.src = audioUrl;
            fileNameSpan.textContent = fileName || 'TTS Demo';
            player.play();

        } else {
            fileNameSpan.textContent = '音频生成失败，请检查API Key或配额';
            console.error("TTS API did not return valid audio data:", result);
        }
    } catch (error) {
        fileNameSpan.textContent = '音频生成错误: ' + error.message;
        console.error("Error during TTS generation:", error);
    } finally {
        if (button) button.innerHTML = originalText;
    }
};

// --- UTILITY FUNCTIONS ---
const showMessage = (message, type = "info") => {
    const messageBox = document.createElement('div');
    const bgColor = type === "error" ? "bg-red-500" : type === "warning" ? "bg-yellow-500" : "bg-blue-500";

    messageBox.className = `fixed top-4 right-4 ${bgColor} text-white p-4 rounded-lg shadow-xl z-[70] transition-opacity duration-300`;
    messageBox.innerHTML = `
        <div class="flex items-center">
            <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path>
            </svg>
            <span>${message}</span>
        </div>
    `;
    document.body.appendChild(messageBox);

    setTimeout(() => {
        messageBox.style.opacity = '0';
        setTimeout(() => {
            if (messageBox.parentNode) {
                messageBox.parentNode.removeChild(messageBox);
            }
        }, 300);
    }, 5000);
};

const generateId = () => {
    return 'id-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
};

// --- API CONNECTION MANAGEMENT ---
const checkApiConnection = async () => {
    try {
        const response = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.health}`);
        if (response.ok) {
            console.log("API connection successful");
            return true;
        } else {
            throw new Error(`API responded with status: ${response.status}`);
        }
    } catch (error) {
        console.warn("API connection failed:", error.message);
        return false;
    }
};

const initializeApiConnection = async () => {
    const isConnected = await checkApiConnection();
    return isConnected;
};

// --- DATA MANAGEMENT FUNCTIONS ---
const loadDataFromAPI = async () => {
    try {
        secondaryFieldsData = await dataService.getAllData();
        console.log("Data loaded successfully from API");
        return secondaryFieldsData;
    } catch (error) {
        console.error("Error loading data:", error);
        showMessage("加载数据失败: " + error.message, "error");
        secondaryFieldsData = [];
        return secondaryFieldsData;
    }
};

const saveDataToAPI = async (data) => {
    try {
        await dataService.saveData(data);
        console.log("Data saved successfully to API");
        return true;
    } catch (error) {
        console.error("Error saving data:", error);
        showMessage("保存数据失败: " + error.message, "error");
        return false;
    }
};

const setupDataListener = () => {
    console.log("API data listener setup complete");
};

const checkAndInitializeData = async () => {
    secondaryFieldsData = await loadDataFromAPI();
    renderDashboard(secondaryFieldsData);
};

// --- DATA EXPORT/IMPORT ---
const addDataManagementButtons = () => {
    const adminContent = document.getElementById('admin-content');
    if (adminContent) {
        const managementButtons = `
            <div class="space-y-4 mb-6">
                <div class="bg-white p-4 rounded-lg shadow">
                    <h3 class="text-lg font-semibold mb-3">数据管理</h3>
                    <div class="grid grid-cols-1 gap-4">
                        <div class="text-center">
                            <div class="text-sm text-gray-600 mb-4">
                                当前连接: <code class="bg-gray-100 px-2 py-1 rounded">${API_CONFIG.baseUrl}</code>
                            </div>
                            <div class="flex justify-center space-x-2">
                                <button onclick="exportData()" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                                    📥 导出数据
                                </button>
                                <button onclick="importData()" class="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700">
                                    📤 导入数据
                                </button>
                                <button onclick="testApiConnection()" class="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
                                    🔄 测试连接
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        adminContent.insertAdjacentHTML('afterbegin', managementButtons);
    }
};

window.exportData = () => {
    const dataStr = JSON.stringify(secondaryFieldsData, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tts-industry-data.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showMessage("数据导出成功", "info");
};

window.importData = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const importedData = JSON.parse(event.target.result);
                if (Array.isArray(importedData)) {
                    await dataService.saveData(importedData);
                    secondaryFieldsData = await dataService.getAllData();
                    renderDashboard(secondaryFieldsData);
                    if (document.getElementById('admin-view').style.display !== 'none') {
                        renderAdminPanel(secondaryFieldsData);
                    }
                    showMessage("数据导入成功", "info");
                } else {
                    throw new Error("导入的数据格式不正确");
                }
            } catch (error) {
                console.error("Error importing data:", error);
                showMessage("导入数据失败: " + error.message, "error");
            }
        };
        reader.readAsText(file);
    };
    input.click();
};

// --- 测试连接功能 ---
window.testApiConnection = async () => {
    const isConnected = await checkApiConnection();
    if (isConnected) {
        showMessage(`API连接正常`, "info");
    } else {
        showMessage(`API连接失败，请确保后端服务正在运行`, "error");
    }
};

// --- DASHBOARD RENDERING (D3.js) ---
const aggregateData = (data) => {
    const primaryMap = {};

    data.forEach(d => {
        const p = d.primaryField;
        if (!primaryMap[p]) {
            primaryMap[p] = {
                primaryField: p,
                marketSize: 0,
                growthRateSum: 0,
                count: 0,
                reserveQuantity: 0,
                leadingStatuses: [],
                secondaryFields: []
            };
        }

        primaryMap[p].marketSize += d.marketSize;
        primaryMap[p].growthRateSum += d.growthRate;
        primaryMap[p].count += 1;
        primaryMap[p].reserveQuantity += d.reserveQuantity;
        primaryMap[p].leadingStatuses.push(d.leadingStatus);
        primaryMap[p].secondaryFields.push(d);
    });

    return Object.values(primaryMap).map(p => {
        const {leadingStatuses, growthRateSum, count} = p;
        p.growthRate = growthRateSum / count;

        // Determine overall leading status (lowest level)
        if (leadingStatuses.includes("落后")) {
            p.leadingStatus = "落后";
        } else if (leadingStatuses.includes("持平")) {
            p.leadingStatus = "持平";
        } else {
            p.leadingStatus = "领先";
        }

        return p;
    });
};

const renderDashboard = (data) => {
    document.getElementById('loading-dashboard').style.display = 'none';
    const aggregated = aggregateData(data);
    const container = document.getElementById('bubble-chart');
    container.innerHTML = '';

    const margin = {top: 30, right: 30, bottom: 50, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;

    if (aggregated.length === 0) {
        container.innerHTML = '<div class="text-center text-xl text-gray-500 pt-20">暂无数据，请先确保后端服务正常运行。</div>';
        return;
    }

    const svg = d3.select(container).append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // Scales
    const xMax = d3.max(aggregated, d => d.marketSize) * 1.1;
    const yMax = d3.max(aggregated, d => d.growthRate) * 1.1;
    const rMax = d3.max(aggregated, d => d.reserveQuantity);

    const xScale = d3.scaleLinear()
        .domain([0, xMax])
        .range([0, width]);

    const yScale = d3.scaleLinear()
        .domain([0, yMax])
        .range([height, 0]);

    const rScale = d3.scaleSqrt()
        .domain([0, rMax])
        .range([5, 50]);

    // Axes
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).ticks(5).tickFormat(d => d.toFixed(0) + '亿'));

    svg.append("g")
        .call(d3.axisLeft(yScale).ticks(5).tickFormat(d => d.toFixed(0) + '%'));

    // Bubbles
    const bubbles = svg.selectAll(".bubble-group")
        .data(aggregated)
        .enter()
        .append("g")
        .attr("class", "bubble-group")
        .attr("transform", d => `translate(${xScale(d.marketSize)},${yScale(d.growthRate)})`)
        .on("click", (event, d) => showDetailModal(d));

    // Draw the circle
    bubbles.append("circle")
        .attr("class", d => `bubble leading-${d.leadingStatus}`)
        .attr("r", d => rScale(d.reserveQuantity))
        .attr("stroke", "#333")
        .attr("stroke-width", 1.5)
        .attr("opacity", 0.7);

    // Add text label
    bubbles.append("text")
        .attr("dy", 4)
        .attr("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#333")
        .style("pointer-events", "none")
        .text(d => d.primaryField);

    // Tooltip
    bubbles.append("title").text(d =>
        `${d.primaryField} (${d.leadingStatus})\n` +
        `市场规模: ${d.marketSize.toFixed(1)}亿\n` +
        `增长率: ${d.growthRate.toFixed(1)}%\n` +
        `音库储备: ${d.reserveQuantity}个`
    );
};

// --- DETAIL MODAL LOGIC ---
const showDetailModal = (primaryData) => {
    const modal = document.getElementById('detail-modal');
    document.getElementById('modal-title').textContent = `${primaryData.primaryField} - 领域分析`;
    const content = document.getElementById('modal-content');
    content.innerHTML = '';

    // Add summary metrics
    const summaryHTML = `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-center">
                <div class="p-4 bg-blue-50 rounded-xl">
                    <p class="text-sm text-gray-500">总市场规模 (亿)</p>
                    <p class="text-3xl font-bold text-blue-600">${primaryData.marketSize.toFixed(1)}</p>
                </div>
                <div class="p-4 bg-green-50 rounded-xl">
                    <p class="text-sm text-gray-500">平均增长率 (%)</p>
                    <p class="text-3xl font-bold text-green-600">${primaryData.growthRate.toFixed(1)}</p>
                </div>
                <div class="p-4 bg-yellow-50 rounded-xl">
                    <p class="text-sm text-gray-500">综合领先性</p>
                    <p class="text-3xl font-bold text-gray-800 flex items-center justify-center">
                        <span class="w-4 h-4 rounded-full status-dot-${primaryData.leadingStatus} mr-2"></span>
                        ${primaryData.leadingStatus}
                    </p>
                </div>
            </div>
            <h4 class="text-xl font-semibold border-b pb-2 mb-4 text-gray-700">二级应用领域详情</h4>
        `;
    content.insertAdjacentHTML('beforeend', summaryHTML);

    primaryData.secondaryFields.forEach(d => {
        let competitorsHTML = '暂无布局';
        const comps = d.competitors || [];
        if (comps.length > 0) {
            competitorsHTML = comps.map(c => {
                const partnerships = (c.partnerships || []).map(p =>
                    `<li class="text-xs text-gray-500 pl-2">合作方: ${p.company} -> 落地应用: ${p.details}</li>`
                ).join('');
                return `
                        <div class="p-3 bg-white rounded-lg border my-2">
                            <p class="font-semibold text-sm">${c.name} - 音库布局: ${c.layoutCount}个</p>
                            <p class="text-sm text-gray-600">音库名称: ${c.libraryName}</p>
                            <div class="flex items-center text-xs text-indigo-500 hover:text-indigo-700 cursor-pointer"
                                onclick="playTTS('${c.demoText}', '竞品 ${c.name} Demo', event)">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd" /></svg>
                                播放 Demo: ${c.demoText.substring(0, 15)}...
                            </div>
                            <ul class="list-disc pl-5 mt-1">${partnerships}</ul>
                        </div>
                    `;
            }).join('');
        }

        let hotSourcesHTML = '暂无信息';
        const sources = d.hotSources || [];
        if (sources.length > 0) {
            hotSourcesHTML = sources.map(s => `
                    <div class="flex justify-between items-center text-sm p-1">
                        <span>${s.name} (${s.description})</span>
                        <div class="text-xs text-indigo-500 hover:text-indigo-700 cursor-pointer"
                            onclick="playTTS('${s.demoText}', '热门音源 ${s.name} Demo', event)">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1 inline" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd" /></svg>
                            播放 Demo: ${s.demoText.substring(0, 10)}...
                        </div>
                    </div>
                `).join('');
        }

        const itemHTML = `
                <div class="p-6 border border-gray-200 rounded-xl shadow-md bg-gray-50">
                    <div class="flex justify-between items-center border-b pb-3 mb-3">
                        <h5 class="text-xl font-bold text-indigo-600">${d.secondaryField}</h5>
                        <span class="px-3 py-1 text-sm font-semibold rounded-full btn-status-${d.leadingStatus}">
                            ${d.leadingStatus}
                        </span>
                    </div>

                    <div class="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div><span class="text-gray-500">市场规模:</span> <span class="font-medium">${d.marketSize}亿</span></div>
                        <div><span class="text-gray-500">增长率:</span> <span class="font-medium">${d.growthRate}%</span></div>
                        <div><span class="text-gray-500">我方储备量 (个):</span> <span class="font-medium">${d.reserveQuantity}</span></div>
                        <div><span class="text-gray-500">我方总时长 (小时):</span> <span class="font-medium">${d.reserveDuration}</span></div>
                    </div>

                    <div class="space-y-3">
                        <div class="p-3 bg-white rounded-lg border">
                            <p class="font-semibold text-base mb-1">用户需求/痛点</p>
                            <p class="text-sm text-gray-700">${d.userDemand}</p>
                            <p class="text-xs text-gray-500 mt-1">文件描述/链接: ${d.userDemandFileDescription || '无'}</p>
                        </div>

                        <div class="grid grid-cols-2 gap-3">
                            <div class="p-3 bg-white rounded-lg border">
                                <p class="font-semibold text-base mb-1">市场热门声音来源</p>
                                ${hotSourcesHTML}
                            </div>
                            <div class="p-3 bg-white rounded-lg border">
                                <p class="font-semibold text-base mb-1">数据缺口分析</p>
                                <p class="text-sm text-gray-700">
                                    <span class="font-bold text-${d.hasDataGap ? 'red-600' : 'green-600'}">${d.hasDataGap ? '有缺口' : '无缺口'}</span><br>
                                    <span class="text-gray-500">渠道:</span> ${d.acquisitionChannels.join(', ')}<br>
                                    <span class="text-gray-500">链接/描述:</span> ${d.datasetLinks}<br>
                                    <span class="text-gray-500 text-xs">文件描述:</span> ${d.datasetLinksFileDescription || '无'}
                                </p>
                            </div>
                        </div>

                        <div class="p-3 bg-white rounded-lg border">
                            <p class="font-semibold text-base mb-2">竞品布局情况</p>
                            ${competitorsHTML}
                        </div>
                    </div>
                </div>
            `;
        content.insertAdjacentHTML('beforeend', itemHTML);
    });

    modal.style.display = 'flex';
};

window.hideModal = (id) => {
    const modal = document.getElementById(id);
    if (modal) {
        modal.style.display = 'none';
    }
    if (id === 'detail-modal' || id === 'edit-modal') {
        document.getElementById('audio-player').pause();
        document.getElementById('audio-player-container').classList.add('hidden');
    }
};

// --- ADMIN PANEL LOGIC ---
window.changeView = (view) => {
    // 获取相关元素
    const dashboardView = document.getElementById('dashboard-view');
    const adminView = document.getElementById('admin-view');
    const btnDashboard = document.getElementById('btn-dashboard');
    const btnAdmin = document.getElementById('btn-admin');

    // 检查元素是否存在，然后进行操作
    if (dashboardView) dashboardView.style.display = view === 'dashboard' ? 'block' : 'none';
    if (adminView) adminView.style.display = view === 'admin' ? 'block' : 'none';

    // 更新按钮样式（如果按钮存在）
    if (btnDashboard) {
        btnDashboard.classList.toggle('bg-indigo-600', view === 'dashboard');
        btnDashboard.classList.toggle('bg-gray-200', view !== 'dashboard');
        btnDashboard.classList.toggle('text-white', view === 'dashboard');
        btnDashboard.classList.toggle('text-gray-700', view !== 'dashboard');
    }

    if (btnAdmin) {
        btnAdmin.classList.toggle('bg-indigo-600', view === 'admin');
        btnAdmin.classList.toggle('bg-gray-200', view !== 'admin');
        btnAdmin.classList.toggle('text-white', view === 'admin');
        btnAdmin.classList.toggle('text-gray-700', view !== 'admin');
    }

    if (view === 'admin' && adminView) {
        document.getElementById('loading-admin').style.display = 'block';
        renderAdminPanel(secondaryFieldsData);
    } else if (view === 'dashboard' && dashboardView) {
        renderDashboard(secondaryFieldsData);
    }
};

const renderAdminPanel = (data) => {
    document.getElementById('loading-admin').style.display = 'none';
    const content = document.getElementById('admin-content');

    // Clear existing content but preserve data management buttons
    const managementButtons = content.querySelector('.space-y-4');
    content.innerHTML = '';
    if (managementButtons) {
        content.appendChild(managementButtons);
    } else {
        addDataManagementButtons();
    }

    // Add New Button
    const newBtnHTML = `
            <button onclick="openEditModal(null)" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 mb-4">
                + 添加新的二级领域
            </button>
        `;
    content.insertAdjacentHTML('beforeend', newBtnHTML);

    let tableHTML = `<div class="bg-white rounded-xl shadow-lg overflow-hidden">
            <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">一级领域</th>
                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">二级领域</th>
                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">规模/增长率</th>
                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">音库储备</th>
                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">我方领先性</th>
                        <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">操作</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
        `;

    data.forEach(d => {
        tableHTML += `
                <tr>
                    <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">${d.primaryField}</td>
                    <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">${d.secondaryField}</td>
                    <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                        ${d.marketSize}亿 / ${d.growthRate}%
                    </td>
                    <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                        ${d.reserveQuantity} 个 / ${d.reserveDuration} h
                    </td>
                    <td class="px-4 py-2 whitespace-nowrap">
                        <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full btn-status-${d.leadingStatus}">
                            ${d.leadingStatus}
                        </span>
                    </td>
                    <td class="px-4 py-2 whitespace-nowrap text-sm font-medium">
                        <button type="button" onclick="openEditModal('${d.id}')" class="text-indigo-600 hover:text-indigo-900 mr-3">编辑</button>
                        <button type="button" onclick="deleteRecord('${d.id}', '${d.secondaryField}')" class="text-red-600 hover:text-red-900">删除</button>
                    </td>
                </tr>
            `;
    });

    tableHTML += `</tbody></table></div>`;
    content.insertAdjacentHTML('beforeend', tableHTML);
};

// --- DYNAMIC FORM LOGIC ---
const addHotSource = (data = {}) => {
    const container = document.getElementById('hot-sources-container');
    const index = container.children.length;
    const newId = `hot-source-${index}-${Date.now()}`;

    const itemHTML = `
            <div id="${newId}" class="p-4 border rounded-lg bg-gray-50 space-y-2">
                <div class="flex justify-end">
                    <button type="button" onclick="removeDynamicField('${newId}')" class="text-red-500 hover:text-red-700 text-sm">删除</button>
                </div>
                <div>
                    <label class="block text-xs font-medium text-gray-700">声音名称</label>
                    <input type="text" name="hotSourceName" value="${data.name || ''}" class="mt-1 block w-full rounded-md shadow-sm p-2 border text-sm" required placeholder="如：标准女声">
                </div>
                <div>
                    <label class="block text-xs font-medium text-gray-700">TTS Demo 文本</label>
                    <div class="flex space-x-2">
                        <input type="text" name="hotSourceDemoText" value="${data.demoText || ''}" class="mt-1 block w-full rounded-md shadow-sm p-2 border text-sm" required placeholder="输入用于演示的声音文本">
                        <button type="button" onclick="window.playTTS(this.previousElementSibling.value, '热门音源 Demo', event)"
                            class="mt-1 px-3 py-1 bg-blue-500 text-white text-xs rounded-md hover:bg-blue-600 flex-shrink-0">
                            播放 Demo
                        </button>
                    </div>
                </div>
                <div>
                    <label class="block text-xs font-medium text-gray-700">上传文件/音频描述</label>
                    <input type="text" name="hotSourceDescription" value="${data.description || ''}" class="mt-1 block w-full rounded-md shadow-sm p-2 border text-sm" placeholder="描述上传的音频文件内容或链接">
                </div>
            </div>
        `;
    container.insertAdjacentHTML('beforeend', itemHTML);
};
window.addHotSource = addHotSource;

const addCompetitor = (data = {}) => {
    const container = document.getElementById('competitors-container');
    const index = container.children.length;
    const newId = `competitor-${index}-${Date.now()}`;

    const optionsHTML = COMPETITORS_OPTIONS.map(c =>
        `<option value="${c}" ${c === data.name ? 'selected' : ''}>${c}</option>`
    ).join('');

    const itemHTML = `
            <div id="${newId}" class="p-4 border border-indigo-200 rounded-xl bg-indigo-50 space-y-3 competitor-item">
                <div class="flex justify-between items-center">
                    <h5 class="font-semibold text-indigo-700">竞品 #${index + 1}</h5>
                    <button type="button" onclick="removeDynamicField('${newId}')" class="text-red-500 hover:text-red-700 text-sm">删除</button>
                </div>
                <div class="grid grid-cols-2 gap-3">
                    <div>
                        <label class="block text-xs font-medium text-gray-700">竞品公司</label>
                        <select name="compName" class="mt-1 block w-full rounded-md shadow-sm p-2 border text-sm" required>
                            <option value="">-- 请选择 --</option>
                            ${optionsHTML}
                        </select>
                    </div>
                    <div>
                        <label class="block text-xs font-medium text-gray-700">音库布局数量 (个)</label>
                        <input type="number" name="compLayoutCount" value="${data.layoutCount || ''}" class="mt-1 block w-full rounded-md shadow-sm p-2 border text-sm" required>
                    </div>
                </div>
                <div>
                    <label class="block text-xs font-medium text-gray-700">音库名称</label>
                    <input type="text" name="compLibraryName" value="${data.libraryName || ''}" class="mt-1 block w-full rounded-md shadow-sm p-2 border text-sm" required>
                </div>
                <div>
                    <label class="block text-xs font-medium text-gray-700">音频 Demo 文本</label>
                    <div class="flex space-x-2">
                        <input type="text" name="compDemoText" value="${data.demoText || ''}" class="mt-1 block w-full rounded-md shadow-sm p-2 border text-sm" required placeholder="输入竞品音库演示文本">
                        <button type="button" onclick="window.playTTS(this.previousElementSibling.value, '竞品 Demo', event)"
                            class="mt-1 px-3 py-1 bg-blue-500 text-white text-xs rounded-md hover:bg-blue-600 flex-shrink-0">
                            播放 Demo
                        </button>
                    </div>
                </div>

                <!-- Partnerships -->
                <div class="pt-2">
                    <label class="block text-sm font-bold text-indigo-700 mb-1">合作公司及落地应用</label>
                    <div id="${newId}-partnerships" class="space-y-2 pl-2 border-l border-indigo-300">
                        <!-- Dynamic partnership forms will be here -->
                    </div>
                    <button type="button" onclick="addPartnership('${newId}-partnerships')" class="mt-2 px-3 py-1 text-xs bg-indigo-300 text-indigo-800 rounded-lg hover:bg-indigo-400 transition">
                        + 添加合作
                    </button>
                </div>
            </div>
        `;
    container.insertAdjacentHTML('beforeend', itemHTML);

    // Populate existing partnerships
    if (data.partnerships && Array.isArray(data.partnerships)) {
        data.partnerships.forEach(p => addPartnership(`${newId}-partnerships`, p));
    }
};
window.addCompetitor = addCompetitor;

const addPartnership = (containerId, data = {}) => {
    const container = document.getElementById(containerId);
    const index = container.children.length;
    const newId = `partnership-${containerId.split('-')[1]}-${index}-${Date.now()}`;

    const itemHTML = `
            <div id="${newId}" class="p-2 bg-white rounded-md border text-xs space-y-1">
                <div class="flex justify-end">
                    <button type="button" onclick="removeDynamicField('${newId}')" class="text-red-400 hover:text-red-600">×</button>
                </div>
                <div>
                    <label class="block font-medium text-gray-700">合作公司名称</label>
                    <input type="text" name="partnerCompany" value="${data.company || ''}" class="mt-1 block w-full p-1 border rounded-md" required placeholder="如：大众汽车">
                </div>
                <div>
                    <label class="block font-medium text-gray-700">具体落地应用详情 (支持文件描述)</label>
                    <input type="text" name="partnerDetails" value="${data.details || ''}" class="mt-1 block w-full p-1 border rounded-md" required placeholder="如：为新车型提供AI语音导航">
                </div>
                <div>
                    <label class="block font-medium text-gray-700">落地应用文件/链接描述</label>
                    <input type="text" name="partnerFileDescription" value="${data.fileDescription || ''}" class="mt-1 block w-full p-1 border rounded-md" placeholder="描述相关文件或提供链接">
                </div>
            </div>
        `;
    container.insertAdjacentHTML('beforeend', itemHTML);
};
window.addPartnership = addPartnership;

window.removeDynamicField = (id) => {
    document.getElementById(id)?.remove();
};

// --- MODAL POPULATION ---
window.openEditModal = (docId) => {
    const modal = document.getElementById('edit-modal');
    const form = document.getElementById('edit-form');
    form.reset();

    // 清除动态部分
    document.getElementById('hot-sources-container').innerHTML = '';
    document.getElementById('competitors-container').innerHTML = '';

    document.getElementById('edit-doc-id').value = docId || '';
    document.getElementById('edit-modal-title').textContent = docId ? '编辑二级领域数据' : '新增二级领域数据';

    // 填充一级领域下拉选项
    populatePrimaryFieldDropdown();

    if (docId) {
        // 编辑模式
        const data = secondaryFieldsData.find(d => d.id === docId);
        if (data) {
            document.getElementById('form-primaryField').value = data.primaryField || '';
            document.getElementById('form-secondaryField').value = data.secondaryField || '';
            document.getElementById('form-marketSize').value = data.marketSize || 0;
            document.getElementById('form-growthRate').value = data.growthRate || 0;
            document.getElementById('form-reserveQuantity').value = data.reserveQuantity || 0;
            document.getElementById('form-reserveDuration').value = data.reserveDuration || 0;
            document.getElementById('form-leadingStatus').value = data.leadingStatus || '持平';
            document.getElementById('form-userDemand').value = data.userDemand || '';
            document.getElementById('form-userDemandFileDescription').value = data.userDemandFileDescription || '';
            document.getElementById('form-hasDataGap').value = data.hasDataGap ? 'true' : 'false';
            document.getElementById('form-acquisitionChannels').value = (data.acquisitionChannels || []).join(', ');
            document.getElementById('form-datasetLinks').value = data.datasetLinks || '';
            document.getElementById('form-datasetLinksFileDescription').value = data.datasetLinksFileDescription || '';

            // 填充动态部分
            (data.hotSources || []).forEach(addHotSource);
            (data.competitors || []).forEach(addCompetitor);
        }
    } else {
        // 新增模式
        document.getElementById('form-primaryField').value = "";
        document.getElementById('form-marketSize').value = 0;
        document.getElementById('form-growthRate').value = 0;
        document.getElementById('form-reserveQuantity').value = 0;
        document.getElementById('form-reserveDuration').value = 0;
        document.getElementById('form-leadingStatus').value = '持平';
        document.getElementById('form-hasDataGap').value = 'false';

        // 添加初始空动态字段
        addHotSource();
        addCompetitor();
    }

    modal.style.display = 'flex';
};

// 新增函数：填充一级领域下拉选项
function populatePrimaryFieldDropdown() {
    const input = document.getElementById('form-primaryField');
    let datalist = document.getElementById('primaryFieldList');

    if (!datalist) {
        datalist = document.createElement('datalist');
        datalist.id = 'primaryFieldList';
        document.body.appendChild(datalist);
        input.setAttribute('list', 'primaryFieldList');
    }

    const existingFields = [...new Set(secondaryFieldsData.map(item => item.primaryField))];
    datalist.innerHTML = '';

    existingFields.forEach(field => {
        if (field && field.trim() !== '') {
            const option = document.createElement('option');
            option.value = field;
            datalist.appendChild(option);
        }
    });

    input.removeAttribute('readonly');
    input.removeAttribute('disabled');
}

// --- DATA COLLECTION (from dynamic forms) ---
const getHotSourcesData = () => {
    const container = document.getElementById('hot-sources-container');
    return Array.from(container.children).map(item => ({
        name: item.querySelector('[name="hotSourceName"]').value,
        demoText: item.querySelector('[name="hotSourceDemoText"]').value,
        description: item.querySelector('[name="hotSourceDescription"]').value,
    })).filter(s => s.name && s.demoText);
};

const getCompetitorsData = () => {
    const container = document.getElementById('competitors-container');
    return Array.from(container.children).map(item => {
        const partnershipsContainer = item.querySelector('.competitor-item > div:last-child > div:nth-child(2)');

        const partnerships = Array.from(partnershipsContainer.children).map(pItem => ({
            company: pItem.querySelector('[name="partnerCompany"]').value,
            details: pItem.querySelector('[name="partnerDetails"]').value,
            fileDescription: pItem.querySelector('[name="partnerFileDescription"]').value,
        })).filter(p => p.company && p.details);

        return {
            name: item.querySelector('[name="compName"]').value,
            layoutCount: Number(item.querySelector('[name="compLayoutCount"]').value),
            libraryName: item.querySelector('[name="compLibraryName"]').value,
            demoText: item.querySelector('[name="compDemoText"]').value,
            partnerships: partnerships,
        };
    }).filter(c => c.name && c.libraryName);
};

// --- DUPLICATE CHECK FUNCTION ---
window.checkDuplicate = async (primaryField, secondaryField, excludeId = null) => {
    try {
        const response = await fetch(`${API_CONFIG.baseUrl}/api/check-duplicate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                primaryField,
                secondaryField,
                excludeId
            })
        });

        if (!response.ok) {
            throw new Error('检查重复失败');
        }

        return await response.json();
    } catch (error) {
        console.error('去重检查错误:', error);
        return {
            isDuplicate: false,
            message: '检查失败，请稍后重试'
        };
    }
};

const handleEditSubmit = async (event) => {
    event.preventDefault();
    const docId = document.getElementById('edit-doc-id').value;

    const newData = {
        primaryField: document.getElementById('form-primaryField').value,
        secondaryField: document.getElementById('form-secondaryField').value,
        marketSize: Number(document.getElementById('form-marketSize').value),
        growthRate: Number(document.getElementById('form-growthRate').value),
        reserveQuantity: Number(document.getElementById('form-reserveQuantity').value),
        reserveDuration: Number(document.getElementById('form-reserveDuration').value),
        leadingStatus: document.getElementById('form-leadingStatus').value,
        userDemand: document.getElementById('form-userDemand').value,
        userDemandFileDescription: document.getElementById('form-userDemandFileDescription').value,
        hotSources: getHotSourcesData(),
        competitors: getCompetitorsData(),
        hasDataGap: document.getElementById('form-hasDataGap').value === 'true',
        acquisitionChannels: document.getElementById('form-acquisitionChannels').value.split(',').map(s => s.trim()).filter(s => s.length > 0),
        datasetLinks: document.getElementById('form-datasetLinks').value,
        datasetLinksFileDescription: document.getElementById('form-datasetLinksFileDescription').value,
    };

    try {
        // 1. 检查必填字段
        if (!newData.primaryField.trim()) {
            throw new Error("一级领域不能为空");
        }
        if (!newData.secondaryField.trim()) {
            throw new Error("二级领域不能为空");
        }

        // 2. 去重检查
        const duplicateCheck = await checkDuplicate(
            newData.primaryField,
            newData.secondaryField,
            docId || null
        );

        if (duplicateCheck.isDuplicate) {
            throw new Error(duplicateCheck.message);
        }

        // 3. 检查动态表单数据
        if (newData.hotSources.length === 0) {
            throw new Error("请至少添加一个热门声音来源。");
        }
        if (newData.competitors.length === 0) {
            throw new Error("请至少添加一个竞品布局。");
        }

        // 4. 保存数据
        let result;
        if (docId) {
            result = await dataService.updateItem(docId, newData);
            console.log("Document successfully updated!");
        } else {
            result = await dataService.addItem(newData);
            console.log("Document successfully added!");
        }

        // 5. 更新本地数据并刷新UI
        secondaryFieldsData = await dataService.getAllData();
        renderDashboard(secondaryFieldsData);
        if (document.getElementById('admin-view').style.display !== 'none') {
            renderAdminPanel(secondaryFieldsData);
        }

        hideModal('edit-modal');
        showMessage("数据保存成功", "info");

    } catch (error) {
        console.error("保存失败:", error.message);
        showMessage("保存失败: " + error.message, "error");
    }
};

// 修复后的 deleteRecord 函数
window.deleteRecord = async (docId, name) => {
    if (confirm(`您确定要删除二级领域 "${name}" 的数据吗？`)) {
        try {
            await dataService.deleteItem(docId);
            secondaryFieldsData = await dataService.getAllData();
            renderDashboard(secondaryFieldsData);
            if (document.getElementById('admin-view').style.display !== 'none') {
                renderAdminPanel(secondaryFieldsData);
            }
            showMessage("数据删除成功", "info");
            setTimeout(() => {
                const dashboardView = document.getElementById('dashboard-view');
                if (dashboardView.style.display !== 'none') {
                    renderDashboard(secondaryFieldsData);
                }
            }, 100);

        } catch (error) {
            console.error("删除失败:", error);
            showMessage("删除失败: " + error.message, "error");
        }
    }
};

// --- INITIALIZATION ---
window.onload = async () => {
    try {
        // 1. 检查 API 连接
        const apiReady = await initializeApiConnection();
        if (!apiReady) {
            document.getElementById('loading-dashboard').innerHTML = `
                <div class="text-center py-12">
                    <div class="text-red-500 text-4xl mb-4">⚠️</div>
                    <h3 class="text-xl font-bold text-gray-800 mb-2">无法连接到服务器</h3>
                    <p class="text-gray-600 mb-4">请确保 Flask 后端服务正在运行</p>
                    <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800 max-w-md mx-auto">
                        <p class="font-semibold">启动命令：</p>
                        <code class="bg-yellow-100 px-2 py-1 rounded block mt-1">python app.py</code>
                        <p class="mt-2">然后刷新此页面</p>
                    </div>
                </div>
            `;
            return;
        }

        // 2. 设置表单事件监听器
        document.getElementById('edit-form').addEventListener('submit', handleEditSubmit);

        // 3. 添加数据管理按钮到管理面板
        addDataManagementButtons();

        // 4. 初始视图设置
        changeView('dashboard');

        // 5. 初始化数据
        await checkAndInitializeData();

        console.log("系统初始化完成");

    } catch (error) {
        console.error("Initialization failed:", error);
        showMessage("初始化失败: " + error.message, "error");
    }
};