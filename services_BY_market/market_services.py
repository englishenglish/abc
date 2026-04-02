import json
from datetime import datetime, timedelta
import random

# # 领域标签结构
# DOMAIN_TAGS = {
#     "通用场景": ["智能汽车语音助手", "智能家居语音助手", "智能硬件语音助手", "儿童玩具语音助手", "有声图书/出版物",
#                  "高表现力小说", "AI陪伴/社交", "播客", "短视频与社交媒体配音", "影视及动画配音", "游戏配音", "直播",
#                  "智能客服", "企业培训与内部沟通", "广告与营销"],
#     "会议辅助": ["会议纪要播报", "同声传译"],
#     "教育辅学": ["绘本故事朗读", "K12课堂教学", "一对一辅学", "口语陪练", "听力考试", "高等课堂教学", "职业技能教学",
#                  "专业课程教学"],
#     "医疗健康": ["心理辅导", "老年陪伴", "智医助理", "电子语音病例"],
#     "金融与财经": ["财经资讯播报", "智能投顾语音输出", "银行业务办理"],
#     "政务与公共服务": ["政府公告播报", "公共服务热线", "机场/车站广播", "博物馆导览"]
# }

# 行业一级类别
INDUSTRY_L1 = [
    "语音技术", "音乐生成", "视频生成", "图像生成", "识别", "大模型", "行业动态", "语音数据集", "其他"
]


def get_relative_date(days_offset):
    date = datetime.now() - timedelta(days=days_offset)
    return date.strftime('%Y-%m-%d')


def process_uploaded_data(raw_data):
    """
    处理上传的原始数据，转换为标准格式
    """
    processed_data = []

    for index, row in enumerate(raw_data):
        # 列名映射 - 支持多种可能的列名
        column_mappings = {
            'time': ['时间', '日期', 'time', 'date'],
            'company': ['竞品公司', '公司', 'competitor', 'company'],
            'subject': ['主题', '标题', 'subject', 'title'],
            'content': ['内容', '详情', 'content', 'details'],
            'urls': ['来源链接', '链接', 'urls', 'links'],
            'industryL1': ['行业一级类别', '行业类别', 'industryL1', 'industry'],
            'industryL2': ['行业二级类别', '二级类别', 'industryL2', 'subIndustry'],
            'isImportant': ['是否重点关注', '重点关注', 'isImportant', 'important'],
            # 'domainL1': ['领域一级标签', '领域类别', 'domainL1', 'domain'],
            # 'domainL2': ['领域二级标签', '二级领域', 'domainL2', 'subDomain'],
            'remarks': ['备注', '说明', 'remarks', 'note']
        }

        # 查找实际列名
        def find_column_name(possible_names, row):
            for name in possible_names:
                if name in row:
                    return name
            return None

        # 获取实际使用的列名
        actual_columns = {}
        for key, possible_names in column_mappings.items():
            actual_columns[key] = find_column_name(possible_names, row)

        # 处理URL，确保是数组格式
        urls = []
        if actual_columns['urls'] and row[actual_columns['urls']]:
            url_value = row[actual_columns['urls']]
            if isinstance(url_value, list):
                urls = url_value
            elif isinstance(url_value, str):
                # 分割逗号分隔的URL
                urls = [url.strip() for url in url_value.split(',') if url.strip()]

        # 处理是否重点关注字段
        is_important = False
        if actual_columns['isImportant'] and row[actual_columns['isImportant']]:
            important_value = row[actual_columns['isImportant']]
            is_important = (important_value is True or
                            important_value == '是' or
                            important_value == 'true' or
                            important_value == 'True' or
                            important_value == '1' or
                            important_value == 1)

        # 处理时间字段
        time_value = ''
        if actual_columns['time'] and row[actual_columns['time']]:
            time_value = row[actual_columns['time']]
            # 如果是日期对象，转换为字符串
            if isinstance(time_value, datetime):
                time_value = time_value.strftime('%Y-%m-%d')
            # 如果是字符串，尝试解析
            elif isinstance(time_value, str):
                # 处理 "2024.08.13" 格式
                if time_value.count('.') == 2:
                    time_value = time_value.replace('.', '-')
        else:
            # 如果没有时间，使用随机日期
            time_value = get_relative_date(random.randint(0, 45))

        # 处理行业类别
        industry_l1_value = ''
        if actual_columns['industryL1'] and row[actual_columns['industryL1']]:
            industry_l1_value = row[actual_columns['industryL1']]
        else:
            # 如果没有指定，随机选择一个
            industry_l1_value = random.choice(INDUSTRY_L1)

        # 处理领域标签
        # domain_l1_value = ''
        # domain_l2_value = ''
        # if actual_columns['domainL1'] and row[actual_columns['domainL1']]:
        #     domain_l1_value = row[actual_columns['domainL1']]
        # else:
        #     # 如果没有指定，随机选择一个
        #     domain_l1_keys = list(DOMAIN_TAGS.keys())
        #     domain_l1_value = random.choice(domain_l1_keys)
        #
        # if actual_columns['domainL2'] and row[actual_columns['domainL2']]:
        #     domain_l2_value = row[actual_columns['domainL2']]
        # else:
        #     # 如果没有指定，从选定的domainL1中随机选择一个
        #     domain_l2_list = DOMAIN_TAGS.get(domain_l1_value, [])
        #     domain_l2_value = random.choice(domain_l2_list) if domain_l2_list else '-'

        # 构建最终数据对象
        processed_row = {
            'id': index,
            'time': time_value,
            'company': row.get(actual_columns['company'], '未知公司') if actual_columns['company'] else '未知公司',
            'subject': row.get(actual_columns['subject'], '默认主题') if actual_columns['subject'] else '默认主题',
            'content': row.get(actual_columns['content'], '默认内容') if actual_columns['content'] else '默认内容',
            'urls': urls,
            'industryL1': industry_l1_value,
            'industryL2': row.get(actual_columns['industryL2'], '-') if actual_columns['industryL2'] else '-',
            'isImportant': is_important,
            # 不再处理领域标签，设为空字符串
            'domainL1': '',
            'domainL2': '',
            'remarks': row.get(actual_columns['remarks'], '无') if actual_columns['remarks'] else '无'
        }

        processed_data.append(processed_row)

    # 按时间倒序排序
    processed_data.sort(key=lambda x: x['time'], reverse=True)
    return processed_data
