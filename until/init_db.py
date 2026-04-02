from APP import create_app
# from voice_app import create_app,init_database
from models.voice_models import db, VoiceLibrary, CompetitorLibrary
"""
运行此脚本前先保证无数据库存在
"""

def init_sample_data():
    """初始化示例数据"""
    app = create_app()

    # 确保数据库已初始化
    # init_database(app)

    with app.app_context():
        # 检查是否已有数据
        if VoiceLibrary.query.first() is not None:
            print("数据库已有数据，跳过初始化")
            return

        # 初始化我方音库数据 (保持之前的10条数据不变)
        voice_data = [
            {
                "id": "T001",
                "speakerId": "SPK_001",
                "speakerName": "张三",
                "productName": "智能客服-甜美女声",
                "businessName": "XX银行智能客服",
                "language": "中文",
                "region": "大陆",
                "gender": "女",
                "age": "青年",
                "style": "甜美",
                "abilities": ["情感", "风格"],
                "abilityDuration": 5.0,
                "abilitySentences": 1000,
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                "storageUrl": "http://storage.example.com/data/001",
                "field1": "智能客服",
                "field2": "银行",
                "method": "TTS 录制",
                "type": "产品库",
                "totalDuration": 20.0,
                "totalSentences": 5000,
                "costPerHour": 5000.0,
                "projectName": "XX银行客服项目",
                "reuse": {"count": 2, "projects": ["XX银行", "YY保险"]},
                "copyright": "公司所有",
                "year": 2023,
                "authorization": "已授权",
                "signed": "是",
                "source": "内部录制"
            },
            {
                "id": "T002",
                "speakerId": "SPK_002",
                "speakerName": "李四",
                "productName": "新闻播报-沉稳男声",
                "businessName": "XX头条新闻",
                "language": "中文",
                "region": "大陆",
                "gender": "男",
                "age": "中年",
                "style": "沉稳",
                "abilities": ["副语言"],
                "abilityDuration": 3.0,
                "abilitySentences": 800,
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
                "storageUrl": "http://storage.example.com/data/002",
                "field1": "新闻媒体",
                "field2": "新闻播报",
                "method": "TTS 录制",
                "type": "产品库",
                "totalDuration": 15.0,
                "totalSentences": 4000,
                "costPerHour": 4500.0,
                "projectName": "XX头条新闻项目",
                "reuse": {"count": 1, "projects": ["XX头条"]},
                "copyright": "公司所有",
                "year": 2022,
                "authorization": "已授权",
                "signed": "是",
                "source": "内部录制"
            },
            {
                "id": "T003",
                "speakerId": "SPK_003",
                "speakerName": "Alice",
                "productName": "English-Friendly Female",
                "businessName": "Oversea Market IVR",
                "language": "英文",
                "region": "美式",
                "gender": "女",
                "age": "青年",
                "style": "亲和",
                "abilities": [],
                "abilityDuration": 0.0,
                "abilitySentences": 0,
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
                "storageUrl": "http://storage.example.com/data/003",
                "field1": "智能客服",
                "field2": "IVR",
                "method": "TTS 录制",
                "type": "产品库",
                "totalDuration": 10.0,
                "totalSentences": 3000,
                "costPerHour": 6000.0,
                "projectName": "Global IVR Project",
                "reuse": {"count": 0, "projects": []},
                "copyright": "公司所有",
                "year": 2023,
                "authorization": "已授权",
                "signed": "是",
                "source": "外部采购"
            },
            {
                "id": "T004",
                "speakerId": "SPK_004",
                "speakerName": "王五",
                "productName": "儿童故事-活泼童声",
                "businessName": "XX故事机",
                "language": "中文",
                "region": "大陆",
                "gender": "男",
                "age": "童声",
                "style": "活泼",
                "abilities": ["情感", "风格"],
                "abilityDuration": 8.0,
                "abilitySentences": 1500,
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                "storageUrl": "http://storage.example.com/data/004",
                "field1": "教育",
                "field2": "儿童故事",
                "method": "TTS 录制",
                "type": "实验库",
                "totalDuration": 12.0,
                "totalSentences": 3500,
                "costPerHour": 5500.0,
                "projectName": "XX故事机项目",
                "reuse": {"count": 1, "projects": ["XX故事机"]},
                "copyright": "公司所有",
                "year": 2024,
                "authorization": "已授权",
                "signed": "是",
                "source": "内部录制"
            },
            {
                "id": "T005",
                "speakerId": "SPK_005",
                "speakerName": "Taro",
                "productName": "日语客服-标准女声",
                "businessName": "Japan Market Service",
                "language": "日语",
                "region": "标准",
                "gender": "女",
                "age": "青年",
                "style": "标准",
                "abilities": [],
                "abilityDuration": 0.0,
                "abilitySentences": 0,
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
                "storageUrl": "http://storage.example.com/data/005",
                "field1": "智能客服",
                "field2": "银行",
                "method": "TTS 录制",
                "type": "产品库",
                "totalDuration": 8.0,
                "totalSentences": 2500,
                "costPerHour": 7000.0,
                "projectName": "Japan Bank Project",
                "reuse": {"count": 0, "projects": []},
                "copyright": "外部授权",
                "year": 2023,
                "authorization": "部分授权",
                "signed": "否",
                "source": "外部采购"
            },
            {
                "id": "T006",
                "speakerId": "SPK_006",
                "speakerName": "AI",
                "productName": "AI助手-中性音",
                "businessName": "内部助手",
                "language": "中文",
                "region": "大陆",
                "gender": "中性",
                "age": "少年",
                "style": "标准",
                "abilities": ["副语言"],
                "abilityDuration": 1.0,
                "abilitySentences": 500,
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
                "storageUrl": "http://storage.example.com/data/006",
                "field1": "智能助手",
                "field2": "AI Bot",
                "method": "合成",
                "type": "实验库",
                "totalDuration": 5.0,
                "totalSentences": 1000,
                "costPerHour": 1000.0,
                "projectName": "AI助手项目",
                "reuse": {"count": 0, "projects": []},
                "copyright": "公司所有",
                "year": 2024,
                "authorization": "已授权",
                "signed": "是",
                "source": "内部录制"
            },
            {
                "id": "T007",
                "speakerId": "SPK_007",
                "speakerName": "赵六",
                "productName": "老年听书-慈祥男声",
                "businessName": "XX听书",
                "language": "中文",
                "region": "大陆",
                "gender": "男",
                "age": "老年",
                "style": "慈祥",
                "abilities": [],
                "abilityDuration": 0.0,
                "abilitySentences": 0,
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                "storageUrl": "http://storage.example.com/data/007",
                "field1": "教育",
                "field2": "听书",
                "method": "TTS 录制",
                "type": "产品库",
                "totalDuration": 25.0,
                "totalSentences": 6000,
                "costPerHour": 4000.0,
                "projectName": "听书项目",
                "reuse": {"count": 0, "projects": []},
                "copyright": "外部授权",
                "year": 2022,
                "authorization": "已授权",
                "signed": "否",
                "source": "外部采购"
            },
            {
                "id": "T008",
                "speakerId": "SPK_008",
                "speakerName": "孙七",
                "productName": "导航语音-清晰女声",
                "businessName": "XX地图导航",
                "language": "中文",
                "region": "大陆",
                "gender": "女",
                "age": "青年",
                "style": "清晰",
                "abilities": ["副语言"],
                "abilityDuration": 2.0,
                "abilitySentences": 600,
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
                "storageUrl": "http://storage.example.com/data/008",
                "field1": "导航",
                "field2": "地图导航",
                "method": "TTS 录制",
                "type": "产品库",
                "totalDuration": 18.0,
                "totalSentences": 4500,
                "costPerHour": 4800.0,
                "projectName": "XX地图项目",
                "reuse": {"count": 3, "projects": ["XX地图", "YY导航", "ZZ出行"]},
                "copyright": "公司所有",
                "year": 2023,
                "authorization": "已授权",
                "signed": "是",
                "source": "内部录制"
            },
            {
                "id": "T009",
                "speakerId": "SPK_009",
                "speakerName": "周八",
                "productName": "广告配音-磁性男声",
                "businessName": "XX品牌广告",
                "language": "中文",
                "region": "大陆",
                "gender": "男",
                "age": "中年",
                "style": "磁性",
                "abilities": ["情感", "风格"],
                "abilityDuration": 6.0,
                "abilitySentences": 1200,
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
                "storageUrl": "http://storage.example.com/data/009",
                "field1": "广告",
                "field2": "品牌广告",
                "method": "TTS 录制",
                "type": "产品库",
                "totalDuration": 14.0,
                "totalSentences": 3200,
                "costPerHour": 6500.0,
                "projectName": "XX品牌广告项目",
                "reuse": {"count": 1, "projects": ["XX品牌"]},
                "copyright": "公司所有",
                "year": 2023,
                "authorization": "已授权",
                "signed": "是",
                "source": "内部录制"
            },
            {
                "id": "T010",
                "speakerId": "SPK_010",
                "speakerName": "吴九",
                "productName": "教育辅导-耐心女声",
                "businessName": "XX在线教育",
                "language": "中文",
                "region": "大陆",
                "gender": "女",
                "age": "青年",
                "style": "耐心",
                "abilities": ["情感"],
                "abilityDuration": 4.0,
                "abilitySentences": 900,
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                "storageUrl": "http://storage.example.com/data/010",
                "field1": "教育",
                "field2": "在线教育",
                "method": "TTS 录制",
                "type": "产品库",
                "totalDuration": 22.0,
                "totalSentences": 5200,
                "costPerHour": 5200.0,
                "projectName": "XX在线教育项目",
                "reuse": {"count": 2, "projects": ["XX教育", "YY学习"]},
                "copyright": "公司所有",
                "year": 2024,
                "authorization": "已授权",
                "signed": "是",
                "source": "内部录制"
            }
        ]

        # 初始化竞品数据 (保持之前的10条数据不变)
        competitor_data = [
            {
                "id": "C001",
                "company": "字节",
                "productName": "Byte-标准女声",
                "language": "中文",
                "region": "大陆",
                "gender": "女",
                "age": "青年",
                "style": "标准",
                "abilities": ["情感"],
                "field1": "智能助手",
                "field2": "AI Bot",
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
            },
            {
                "id": "C002",
                "company": "字节",
                "productName": "Byte-活力男声",
                "language": "中文",
                "region": "大陆",
                "gender": "男",
                "age": "青年",
                "style": "活力",
                "abilities": ["风格"],
                "field1": "教育",
                "field2": "听书",
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
            },
            {
                "id": "C003",
                "company": "阿里",
                "productName": "Ali-客服女声",
                "language": "中文",
                "region": "大陆",
                "gender": "女",
                "age": "青年",
                "style": "亲和",
                "abilities": ["情感"],
                "field1": "智能客服",
                "field2": "银行",
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
            },
            {
                "id": "C004",
                "company": "MinMax",
                "productName": "MM-自然对话男",
                "language": "中文",
                "region": "大陆",
                "gender": "男",
                "age": "中年",
                "style": "自然",
                "abilities": ["副语言", "情感"],
                "field1": "智能助手",
                "field2": "AI Bot",
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
            },
            {
                "id": "C005",
                "company": "Gemini",
                "productName": "Gemini-US-Female",
                "language": "英文",
                "region": "美式",
                "gender": "女",
                "age": "青年",
                "style": "标准",
                "abilities": ["副语言"],
                "field1": "智能助手",
                "field2": "AI Bot",
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
            },
            {
                "id": "C006",
                "company": "ChatGPT",
                "productName": "GPT-Sky",
                "language": "英文",
                "region": "美式",
                "gender": "女",
                "age": "青年",
                "style": "亲和",
                "abilities": ["情感"],
                "field1": "智能助手",
                "field2": "AI Bot",
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
            },
            {
                "id": "C007",
                "company": "HumeAI",
                "productName": "Hume-Empathetic",
                "language": "英文",
                "region": "美式",
                "gender": "男",
                "age": "中年",
                "style": "共情",
                "abilities": ["情感", "风格"],
                "field1": "智能助手",
                "field2": "心理",
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
            },
            {
                "id": "C008",
                "company": "腾讯",
                "productName": "Tencent-游戏解说男",
                "language": "中文",
                "region": "大陆",
                "gender": "男",
                "age": "青年",
                "style": "激情",
                "abilities": ["情感"],
                "field1": "游戏",
                "field2": "游戏解说",
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
            },
            {
                "id": "C009",
                "company": "百度",
                "productName": "Baidu-地图导航女",
                "language": "中文",
                "region": "大陆",
                "gender": "女",
                "age": "青年",
                "style": "清晰",
                "abilities": ["副语言"],
                "field1": "导航",
                "field2": "地图导航",
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
            },
            {
                "id": "C010",
                "company": "微软",
                "productName": "Microsoft-Cortana",
                "language": "英文",
                "region": "美式",
                "gender": "女",
                "age": "青年",
                "style": "专业",
                "abilities": ["情感", "副语言"],
                "field1": "智能助手",
                "field2": "个人助理",
                "demoAudio": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
            }
        ]

        # 初始化雷达图数据
        radar_data = {
            'name': '竞品对比雷达图',
            'labels': ['音库总数量', '语种音库数量', '语种地域音库数量', '一级应用领域音库数量', '二级应用领域音库数量',
                       '情感能力音库数量'],
            'datasets': [
                {
                    'label': '讯飞 (我方)',
                    'data': [85, 70, 60, 80, 75, 65],
                    'backgroundColor': 'rgba(79, 70, 229, 0.2)',
                    'borderColor': 'rgba(79, 70, 229, 1)',
                    'pointBackgroundColor': 'rgba(79, 70, 229, 1)',
                    'pointBorderColor': '#fff',
                    'pointHoverBackgroundColor': '#fff',
                    'pointHoverBorderColor': 'rgba(79, 70, 229, 1)'
                },
                {
                    'label': '字节',
                    'data': [70, 50, 45, 65, 60, 70],
                    'backgroundColor': 'rgba(59, 130, 246, 0.2)',
                    'borderColor': 'rgba(59, 130, 246, 1)',
                    'pointBackgroundColor': 'rgba(59, 130, 246, 1)',
                    'pointBorderColor': '#fff',
                    'pointHoverBackgroundColor': '#fff',
                    'pointHoverBorderColor': 'rgba(59, 130, 246, 1)'
                },
                {
                    'label': '阿里',
                    'data': [65, 45, 40, 70, 65, 55],
                    'backgroundColor': 'rgba(249, 115, 22, 0.2)',
                    'borderColor': 'rgba(249, 115, 22, 1)',
                    'pointBackgroundColor': 'rgba(249, 115, 22, 1)',
                    'pointBorderColor': '#fff',
                    'pointHoverBackgroundColor': '#fff',
                    'pointHoverBorderColor': 'rgba(249, 115, 22, 1)'
                },
                {
                    'label': 'Gemini/ChatGPT (综合)',
                    'data': [50, 60, 65, 50, 50, 80],
                    'backgroundColor': 'rgba(14, 165, 233, 0.2)',
                    'borderColor': 'rgba(14, 165, 233, 1)',
                    'pointBackgroundColor': 'rgba(14, 165, 233, 1)',
                    'pointBorderColor': '#fff',
                    'pointHoverBackgroundColor': '#fff',
                    'pointHoverBorderColor': 'rgba(14, 165, 233, 1)'
                },
                {
                    'label': 'HumeAI',
                    'data': [20, 10, 10, 25, 25, 90],
                    'backgroundColor': 'rgba(34, 197, 94, 0.2)',
                    'borderColor': 'rgba(34, 197, 94, 1)',
                    'pointBackgroundColor': 'rgba(34, 197, 94, 1)',
                    'pointBorderColor': '#fff',
                    'pointHoverBackgroundColor': '#fff',
                    'pointHoverBorderColor': 'rgba(34, 197, 94, 1)'
                }
            ]
        }

        # 保存数据到数据库
        for item in voice_data:
            voice_lib = VoiceLibrary.from_dict(item)
            db.session.add(voice_lib)

        for item in competitor_data:
            competitor_lib = CompetitorLibrary.from_dict(item)
            db.session.add(competitor_lib)

        # todo：注释部分用于测试动态雷达图功能效果

        # 保存雷达图数据
        # radar_chart = RadarChart.from_dict(radar_data)
        # db.session.add(radar_chart)

        # for dataset_data in radar_data['datasets']:
        #     dataset = RadarDataset(
        #         radar_chart=radar_chart,
        #         label=dataset_data['label'],
        #         data=dataset_data['data'],
        #         backgroundColor=dataset_data['backgroundColor'],
        #         borderColor=dataset_data['borderColor'],
        #         pointBackgroundColor=dataset_data['pointBackgroundColor'],
        #         pointBorderColor=dataset_data['pointBorderColor'],
        #         pointHoverBackgroundColor=dataset_data['pointHoverBackgroundColor'],
        #         pointHoverBorderColor=dataset_data['pointHoverBorderColor']
        #     )
        #     db.session.add(dataset)

        db.session.commit()
        print(
            f"示例数据初始化完成！添加了 {len(voice_data)} 条我方音库数据、{len(competitor_data)} 条竞品数据和雷达图数据。")


if __name__ == '__main__':
    init_sample_data()
