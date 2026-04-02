import os
import sys
import json
# 添加当前目录到 Python 路径
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from APP import create_app
from models.tts_models import db, SecondaryField, HotSource, Competitor, Partnership


def add_sample_data():
    """添加丰富的示例数据，避免重复"""
    app = create_app()

    with app.app_context():
        print("开始添加示例数据...")

        # 扩展的示例数据定义
        sample_data = [
            # 原有数据保持不变...
            {
                "id": "sample-smart-ivr",
                "primary_field": "智能客服",
                "secondary_field": "智能IVR",
                "market_size": 120.0,
                "growth_rate": 15.0,
                "reserve_quantity": 50,
                "reserve_duration": 100,
                "leading_status": "持平",
                "user_demand": "需要更多中老年人声音，以及多语种客服音色。用户希望IVR系统能够更好地理解方言和口音。",
                "user_demand_file_description": "用户反馈文件链接：https://user-feedback.com/ivr-2024",
                "has_data_gap": True,
                "acquisition_channels": ["供应商成品库", "专业录音室", "开源数据集"],
                "dataset_links": "https://ivrdata.com/dataset_2024",
                "dataset_links_file_description": "2024年最新IVR语音数据集，包含多年龄段语音样本",
                "hot_sources": [
                    {
                        "name": "标准女声",
                        "demo_text": "标准女声是智能IVR中最常用的音色，用于清晰、礼貌地提供信息。它的使用频率非常高，需要保持专业和亲切的平衡。",
                        "description": "专业录音室录制，无背景噪音"
                    },
                    {
                        "name": "温和男声",
                        "demo_text": "温和男声在金融服务类IVR中表现优异，能够给用户带来安全感和信任感。",
                        "description": "金融行业专用音色包"
                    }
                ],
                "competitors": [
                    {
                        "name": "阿里",
                        "layout_count": 25,
                        "library_name": "阿里小蜜音色库",
                        "demo_text": "阿里的声音专注于提供流畅、自然的交互体验，特别在电商客服场景表现出色。",
                        "partnerships": [
                            {
                                "company": "中国电信",
                                "details": "用于全国呼叫中心系统的语音导航和客服接待",
                                "file_description": "合作案例白皮书"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "sample-customer-robot",
                "primary_field": "智能客服",
                "secondary_field": "客服机器人",
                "market_size": 200.0,
                "growth_rate": 20.0,
                "reserve_quantity": 120,
                "reserve_duration": 250,
                "leading_status": "领先",
                "user_demand": "需要更具情感色彩、能表达共情和安抚情绪的音色。用户希望客服机器人能够识别用户情绪并相应调整语调。",
                "user_demand_file_description": "情感语音需求分析报告.pdf",
                "has_data_gap": False,
                "acquisition_channels": ["供应商成品库", "定制录音"],
                "dataset_links": "内部数据集 v2.1",
                "dataset_links_file_description": "包含多种情感状态的客服对话语音数据",
                "hot_sources": [
                    {
                        "name": "情感女声",
                        "demo_text": "情感女声能够更好地模拟人类客服，在处理用户投诉和疑难问题时表现出色，能够有效安抚用户情绪。",
                        "description": "多情感状态语音样本集"
                    }
                ],
                "competitors": [
                    {
                        "name": "MinMax",
                        "layout_count": 35,
                        "library_name": "CareVoice AI",
                        "demo_text": "MinMax的情感语音技术在医疗客服领域表现突出，能够提供温暖的关怀体验。",
                        "partnerships": [
                            {
                                "company": "平安健康",
                                "details": "在线医疗咨询机器人语音系统",
                                "file_description": "医疗语音关怀标准"
                            }
                        ]
                    }
                ]
            },
            # 新增数据开始...
            {
                "id": "sample-smart-home",
                "primary_field": "智能家居",
                "secondary_field": "语音控制",
                "market_size": 150.0,
                "growth_rate": 25.0,
                "reserve_quantity": 90,
                "reserve_duration": 180,
                "leading_status": "领先",
                "user_demand": "需要自然、亲切的家庭环境音色，支持远场语音识别和噪音环境下的稳定交互。",
                "user_demand_file_description": "智能家居语音交互需求调研.pdf",
                "has_data_gap": False,
                "acquisition_channels": ["专业录音室", "家庭环境采集"],
                "dataset_links": "内部家居语音库 v4.0",
                "dataset_links_file_description": "包含多种家居场景和背景噪音的语音数据集",
                "hot_sources": [
                    {
                        "name": "家庭女声",
                        "demo_text": "家庭女声在智能家居控制中表现自然亲切，让用户感觉像是在与家人对话。",
                        "description": "家庭环境优化音色"
                    },
                    {
                        "name": "管家男声",
                        "demo_text": "管家男声在复杂指令处理中表现稳定，能够清晰准确地执行多个家居控制命令。",
                        "description": "多设备控制专用音色"
                    }
                ],
                "competitors": [
                    {
                        "name": "阿里",
                        "layout_count": 40,
                        "library_name": "天猫精灵音色库",
                        "demo_text": "阿里的智能家居语音在电商生态中整合度高，支持丰富的智能设备控制。",
                        "partnerships": [
                            {
                                "company": "小米智能家居",
                                "details": "智能音箱语音控制系统合作",
                                "file_description": "智能家居语音合作协议"
                            }
                        ]
                    },
                    {
                        "name": "字节",
                        "layout_count": 28,
                        "library_name": "HomeVoice",
                        "demo_text": "字节的智能家居语音在年轻用户群体中受欢迎，音色时尚现代。",
                        "partnerships": [
                            {
                                "company": "华为全屋智能",
                                "details": "全屋智能语音控制系统",
                                "file_description": "全屋智能语音方案"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "sample-gaming",
                "primary_field": "娱乐游戏",
                "secondary_field": "游戏角色语音",
                "market_size": 95.0,
                "growth_rate": 30.0,
                "reserve_quantity": 110,
                "reserve_duration": 320,
                "leading_status": "持平",
                "user_demand": "需要多样化、富有表现力的角色音色，支持不同游戏类型和角色性格的语音需求。",
                "user_demand_file_description": "游戏行业语音需求分析.pdf",
                "has_data_gap": True,
                "acquisition_channels": ["专业声优", "游戏公司合作", "声音演员库"],
                "dataset_links": "https://github.com/gamevoice/gaming-dataset",
                "dataset_links_file_description": "多游戏类型角色语音数据集",
                "hot_sources": [
                    {
                        "name": "英雄男声",
                        "demo_text": "英雄男声在动作游戏中表现突出，声音充满力量和决心，能够激发玩家的斗志。",
                        "description": "动作游戏角色音色包"
                    },
                    {
                        "name": "魔法女声",
                        "demo_text": "魔法女声在奇幻游戏中表现神秘优雅，声音富有魔幻色彩和吸引力。",
                        "description": "奇幻游戏专用音色"
                    },
                    {
                        "name": "反派音色",
                        "demo_text": "反派音色在剧情游戏中至关重要，需要表现出复杂性和威慑力。",
                        "description": "反派角色专用音色集"
                    }
                ],
                "competitors": [
                    {
                        "name": "HumeAI",
                        "layout_count": 45,
                        "library_name": "GameCharacter AI",
                        "demo_text": "HumeAI的游戏角色语音在情感表达上表现突出，能够生动表现角色内心世界。",
                        "partnerships": [
                            {
                                "company": "腾讯游戏",
                                "details": "多款手游角色语音系统",
                                "file_description": "手游语音技术合作"
                            },
                            {
                                "company": "网易游戏",
                                "details": "大型MMORPG游戏角色语音",
                                "file_description": "端游语音合作协议"
                            }
                        ]
                    },
                    {
                        "name": "ChatGPT",
                        "layout_count": 32,
                        "library_name": "RolePlay Voice",
                        "demo_text": "ChatGPT的游戏语音在角色扮演游戏中表现优异，支持复杂的对话交互。",
                        "partnerships": [
                            {
                                "company": "米哈游",
                                "details": "开放世界游戏NPC语音系统",
                                "file_description": "开放世界语音解决方案"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "sample-medical",
                "primary_field": "医疗健康",
                "secondary_field": "医疗问诊",
                "market_size": 75.0,
                "growth_rate": 18.0,
                "reserve_quantity": 60,
                "reserve_duration": 150,
                "leading_status": "落后",
                "user_demand": "需要专业、温和、富有同情心的医疗音色，能够在敏感的健康话题中给予患者安全感。",
                "user_demand_file_description": "医疗语音应用需求调研.pdf",
                "has_data_gap": True,
                "acquisition_channels": ["专业医疗机构合作", "医疗专家录音"],
                "dataset_links": "https://github.com/medvoice/healthcare-dataset",
                "dataset_links_file_description": "医疗问诊场景语音数据集",
                "hot_sources": [
                    {
                        "name": "医生男声",
                        "demo_text": "医生男声在医疗问诊中表现专业可靠，能够给予患者充分的信任感。",
                        "description": "医疗专业音色认证"
                    },
                    {
                        "name": "护士女声",
                        "demo_text": "护士女声在健康咨询和日常关怀中表现温暖贴心，能够有效缓解患者焦虑。",
                        "description": "护理关怀专用音色"
                    }
                ],
                "competitors": [
                    {
                        "name": "Geimini",
                        "layout_count": 22,
                        "library_name": "MedVoice Pro",
                        "demo_text": "Geimini的医疗语音在多语言医疗咨询中表现突出，支持国际医疗合作。",
                        "partnerships": [
                            {
                                "company": "和睦家医院",
                                "details": "国际医疗咨询服务语音系统",
                                "file_description": "国际医疗语音标准"
                            }
                        ]
                    },
                    {
                        "name": "MinMax",
                        "layout_count": 18,
                        "library_name": "HealthCare Voice",
                        "demo_text": "MinMax的医疗语音在心理健康咨询中表现优异，声音温和富有治愈力。",
                        "partnerships": [
                            {
                                "company": "好心情互联网医院",
                                "details": "心理健康AI咨询师语音系统",
                                "file_description": "心理健康语音技术方案"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "sample-finance",
                "primary_field": "金融服务",
                "secondary_field": "智能投顾",
                "market_size": 110.0,
                "growth_rate": 22.0,
                "reserve_quantity": 70,
                "reserve_duration": 190,
                "leading_status": "持平",
                "user_demand": "需要专业、稳重、可信赖的金融音色，能够在复杂的投资决策中给予用户信心。",
                "user_demand_file_description": "金融语音服务需求分析.pdf",
                "has_data_gap": False,
                "acquisition_channels": ["金融机构合作", "专业财经主播"],
                "dataset_links": "内部金融语音库 v3.5",
                "dataset_links_file_description": "金融投资咨询语音数据集",
                "hot_sources": [
                    {
                        "name": "理财师女声",
                        "demo_text": "理财师女声在个人理财咨询中表现细致耐心，能够清晰解释复杂的金融产品。",
                        "description": "个人理财专用音色"
                    },
                    {
                        "name": "分析师男声",
                        "demo_text": "分析师男声在投资分析和市场解读中表现专业权威，声音充满说服力。",
                        "description": "投资分析专用音色"
                    }
                ],
                "competitors": [
                    {
                        "name": "阿里",
                        "layout_count": 35,
                        "library_name": "蚂蚁财富音色库",
                        "demo_text": "阿里的金融语音在移动支付和理财应用中整合度高，用户体验流畅。",
                        "partnerships": [
                            {
                                "company": "蚂蚁财富",
                                "details": "智能理财顾问语音服务系统",
                                "file_description": "金融科技语音解决方案"
                            }
                        ]
                    },
                    {
                        "name": "字节",
                        "layout_count": 25,
                        "library_name": "FinanceAI Voice",
                        "demo_text": "字节的金融语音在年轻投资者中受欢迎，音色现代富有活力。",
                        "partnerships": [
                            {
                                "company": "雪球",
                                "details": "投资社区AI语音助手",
                                "file_description": "投资社区语音合作"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "sample-government",
                "primary_field": "公共服务",
                "secondary_field": "智能政务",
                "market_size": 65.0,
                "growth_rate": 12.0,
                "reserve_quantity": 45,
                "reserve_duration": 120,
                "leading_status": "落后",
                "user_demand": "需要正式、清晰、易懂的政务音色，能够准确传达政策信息并服务不同文化程度的市民。",
                "user_demand_file_description": "政务语音服务需求调研.pdf",
                "has_data_gap": True,
                "acquisition_channels": ["政府机构合作", "公共服务录音"],
                "dataset_links": "https://github.com/govvoice/public-service-dataset",
                "dataset_links_file_description": "政务服务场景语音数据集",
                "hot_sources": [
                    {
                        "name": "政务女声",
                        "demo_text": "政务女声在政策宣传和公共服务中表现清晰易懂，声音正式而不失亲和力。",
                        "description": "政务服务专用音色"
                    },
                    {
                        "name": "公告男声",
                        "demo_text": "公告男声在重要通知和紧急广播中表现权威可靠，能够引起市民重视。",
                        "description": "公共广播专用音色"
                    }
                ],
                "competitors": [
                    {
                        "name": "Geimini",
                        "layout_count": 20,
                        "library_name": "GovVoice System",
                        "demo_text": "Geimini的政务语音在多语言公共服务中表现突出，支持国际化城市服务。",
                        "partnerships": [
                            {
                                "company": "上海市人民政府",
                                "details": "12345市民服务热线语音系统",
                                "file_description": "政务服务语音标准"
                            }
                        ]
                    },
                    {
                        "name": "阿里",
                        "layout_count": 28,
                        "library_name": "政务小蜜音色库",
                        "demo_text": "阿里的政务语音在数字政府建设中应用广泛，支持复杂的政务服务流程。",
                        "partnerships": [
                            {
                                "company": "浙江省数字政府",
                                "details": "最多跑一次语音服务系统",
                                "file_description": "数字政府语音解决方案"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "sample-retail",
                "primary_field": "零售电商",
                "secondary_field": "智能导购",
                "market_size": 130.0,
                "growth_rate": 28.0,
                "reserve_quantity": 85,
                "reserve_duration": 220,
                "leading_status": "领先",
                "user_demand": "需要热情、专业、有说服力的导购音色，能够有效促进销售并提升购物体验。",
                "user_demand_file_description": "零售语音导购需求分析.pdf",
                "has_data_gap": False,
                "acquisition_channels": ["零售企业合作", "专业销售录音"],
                "dataset_links": "内部零售语音库 v2.8",
                "dataset_links_file_description": "零售导购场景语音数据集",
                "hot_sources": [
                    {
                        "name": "导购女声",
                        "demo_text": "导购女声在时尚零售中表现热情专业，能够有效吸引顾客并促进购买决策。",
                        "description": "时尚零售专用音色"
                    },
                    {
                        "name": "专家男声",
                        "demo_text": "专家男声在高端产品和专业设备销售中表现权威可信，能够建立品牌信任。",
                        "description": "专业产品销售音色"
                    }
                ],
                "competitors": [
                    {
                        "name": "字节",
                        "layout_count": 38,
                        "library_name": "ShopVoice AI",
                        "demo_text": "字节的零售语音在直播电商中表现突出，音色活泼富有感染力。",
                        "partnerships": [
                            {
                                "company": "抖音电商",
                                "details": "直播带货AI语音助手",
                                "file_description": "直播电商语音方案"
                            }
                        ]
                    },
                    {
                        "name": "阿里",
                        "layout_count": 42,
                        "library_name": "淘宝直播音色库",
                        "demo_text": "阿里的零售语音在传统电商平台中成熟稳定，支持大规模并发服务。",
                        "partnerships": [
                            {
                                "company": "淘宝直播",
                                "details": "电商直播智能语音导购",
                                "file_description": "电商语音导购标准"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "sample-transport",
                "primary_field": "交通运输",
                "secondary_field": "公共交通播报",
                "market_size": 55.0,
                "growth_rate": 10.0,
                "reserve_quantity": 40,
                "reserve_duration": 110,
                "leading_status": "持平",
                "user_demand": "需要清晰、稳定、抗干扰的播报音色，能够在嘈杂的交通环境中准确传达信息。",
                "user_demand_file_description": "交通语音播报需求调研.pdf",
                "has_data_gap": True,
                "acquisition_channels": ["交通部门合作", "专业播报员录音"],
                "dataset_links": "https://github.com/transvoice/transport-dataset",
                "dataset_links_file_description": "公共交通环境语音数据集",
                "hot_sources": [
                    {
                        "name": "地铁女声",
                        "demo_text": "地铁女声在轨道交通播报中表现清晰稳定，能够在嘈杂环境中准确传达站点信息。",
                        "description": "轨道交通专用音色"
                    },
                    {
                        "name": "机场男声",
                        "demo_text": "机场男声在航空播报中表现专业权威，声音穿透力强且富有国际感。",
                        "description": "航空播报专用音色"
                    }
                ],
                "competitors": [
                    {
                        "name": "Geimini",
                        "layout_count": 25,
                        "library_name": "TransVoice Pro",
                        "demo_text": "Geimini的交通语音在国际机场和地铁系统中应用广泛，支持多语言播报。",
                        "partnerships": [
                            {
                                "company": "北京首都机场",
                                "details": "国际航班多语言语音播报系统",
                                "file_description": "国际交通语音标准"
                            }
                        ]
                    },
                    {
                        "name": "ChatGPT",
                        "layout_count": 18,
                        "library_name": "PublicTransport Voice",
                        "demo_text": "ChatGPT的交通语音在智能公交系统中表现稳定，支持实时信息更新。",
                        "partnerships": [
                            {
                                "company": "深圳公交集团",
                                "details": "智能公交语音报站系统",
                                "file_description": "公交语音技术方案"
                            }
                        ]
                    }
                ]
            },
            {
                "id": "sample-enterprise",
                "primary_field": "企业服务",
                "secondary_field": "会议转录",
                "market_size": 85.0,
                "growth_rate": 20.0,
                "reserve_quantity": 65,
                "reserve_duration": 170,
                "leading_status": "领先",
                "user_demand": "需要准确、专业、支持专业术语的转录音色，能够在复杂的商业会议中准确记录和转述。",
                "user_demand_file_description": "企业会议语音需求分析.pdf",
                "has_data_gap": False,
                "acquisition_channels": ["企业客户合作", "专业会议录音"],
                "dataset_links": "内部企业语音库 v3.2",
                "dataset_links_file_description": "商业会议场景语音数据集",
                "hot_sources": [
                    {
                        "name": "会议女声",
                        "demo_text": "会议女声在商业会议转录中表现准确专业，能够清晰转述复杂的商业讨论。",
                        "description": "商业会议专用音色"
                    },
                    {
                        "name": "演讲男声",
                        "demo_text": "演讲男声在企业宣讲和公开演讲中表现权威有力，声音富有感染力。",
                        "description": "公开演讲专用音色"
                    }
                ],
                "competitors": [
                    {
                        "name": "MinMax",
                        "layout_count": 32,
                        "library_name": "MeetingAI Voice",
                        "demo_text": "MinMax的会议语音在跨国企业会议中表现突出，支持多语言实时转录。",
                        "partnerships": [
                            {
                                "company": "华为企业业务",
                                "details": "全球视频会议语音转录系统",
                                "file_description": "企业会议语音解决方案"
                            }
                        ]
                    },
                    {
                        "name": "字节",
                        "layout_count": 28,
                        "library_name": "WorkSpace Voice",
                        "demo_text": "字节的企业语音在协同办公平台中整合度高，支持团队协作场景。",
                        "partnerships": [
                            {
                                "company": "飞书",
                                "details": "智能会议语音助手系统",
                                "file_description": "协同办公语音标准"
                            }
                        ]
                    }
                ]
            }
        ]

        added_count = 0
        skipped_count = 0

        try:
            for record_data in sample_data:
                # 检查是否已存在相同的一级+二级领域组合
                existing = SecondaryField.query.filter_by(
                    primary_field=record_data["primary_field"],
                    secondary_field=record_data["secondary_field"]
                ).first()

                if existing:
                    print(f"⏭️  跳过重复记录: {record_data['primary_field']} -> {record_data['secondary_field']}")
                    skipped_count += 1
                    continue

                # 创建主记录
                main_data = {k: v for k, v in record_data.items() if k not in ['hot_sources', 'competitors']}
                main_data['acquisition_channels'] = json.dumps(main_data['acquisition_channels'], ensure_ascii=False)

                field = SecondaryField(**main_data)
                db.session.add(field)

                # 添加热源数据
                for source_data in record_data.get('hot_sources', []):
                    source = HotSource(
                        secondary_field_id=record_data['id'],
                        name=source_data['name'],
                        demo_text=source_data['demo_text'],
                        description=source_data.get('description', '')
                    )
                    db.session.add(source)

                # 添加竞品数据
                for comp_data in record_data.get('competitors', []):
                    competitor = Competitor(
                        secondary_field_id=record_data['id'],
                        name=comp_data['name'],
                        layout_count=comp_data['layout_count'],
                        library_name=comp_data['library_name'],
                        demo_text=comp_data['demo_text']
                    )
                    db.session.add(competitor)
                    db.session.flush()  # 获取competitor ID

                    # 添加合作伙伴数据
                    for partner_data in comp_data.get('partnerships', []):
                        partnership = Partnership(
                            competitor_id=competitor.id,
                            company=partner_data['company'],
                            details=partner_data['details'],
                            file_description=partner_data.get('file_description', '')
                        )
                        db.session.add(partnership)

                added_count += 1
                print(f"✅ 添加记录: {record_data['primary_field']} -> {record_data['secondary_field']}")

            db.session.commit()
            print("\n" + "=" * 50)
            print(f"示例数据添加完成！")
            print(f"✅ 成功添加: {added_count} 条记录")
            print(f"⏭️  跳过重复: {skipped_count} 条记录")
            print(f"📊 总计: {added_count + skipped_count} 条数据处理")

            # 显示添加的记录统计
            fields = SecondaryField.query.all()
            primary_stats = {}
            for field in fields:
                if field.primary_field not in primary_stats:
                    primary_stats[field.primary_field] = 0
                primary_stats[field.primary_field] += 1

            print("\n📈 当前数据库统计:")
            for primary, count in sorted(primary_stats.items()):
                print(f"   {primary}: {count} 个二级领域")
            print(f"   总计: {len(fields)} 条记录")

            # 显示市场概况
            total_market = sum(field.market_size for field in fields)
            avg_growth = sum(field.growth_rate for field in fields) / len(fields) if fields else 0
            print(f"\n📊 市场概况:")
            print(f"   总市场规模: {total_market:.1f} 亿元")
            print(f"   平均增长率: {avg_growth:.1f}%")

        except Exception as e:
            db.session.rollback()
            print(f"❌ 添加数据时出错: {e}")
            import traceback
            traceback.print_exc()


if __name__ == '__main__':
    add_sample_data()
