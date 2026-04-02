import pandas as pd
import random
from datetime import datetime, timedelta
import numpy as np
import os, sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))


def generate_mock_excel_data():
    """
    生成模拟行业调研数据的Excel文件
    """

    # 预定义数据
    competitors = ["OpenAI", "Google", "科大讯飞", "字节跳动", "ElevenLabs",
                   "Suno AI", "Midjourney", "商汤科技", "Minimax", "Anthropic",
                   "百度", "腾讯", "阿里巴巴", "华为", "微软", "Meta", "Amazon", "苹果"]

    industry_l1 = ["语音技术", "音乐生成", "视频生成", "图像生成", "识别", "大模型", "行业动态", "语音数据集", "其他"]

    domain_tags = {
        "通用场景": ["智能汽车语音助手", "智能家居语音助手", "智能硬件语音助手", "儿童玩具语音助手",
                     "有声图书/出版物", "高表现力小说", "AI陪伴/社交", "播客", "短视频与社交媒体配音",
                     "影视及动画配音", "游戏配音", "直播", "智能客服", "企业培训与内部沟通", "广告与营销"],
        "会议辅助": ["会议纪要播报", "同声传译"],
        "教育辅学": ["绘本故事朗读", "K12课堂教学", "一对一辅学", "口语陪练", "听力考试",
                     "高等课堂教学", "职业技能教学", "专业课程教学"],
        "医疗健康": ["心理辅导", "老年陪伴", "智医助理", "电子语音病例"],
        "金融与财经": ["财经资讯播报", "智能投顾语音输出", "银行业务办理"],
        "政务与公共服务": ["政府公告播报", "公共服务热线", "机场/车站广播", "博物馆导览"]
    }

    focus_tags_list = ["低延迟", "端侧模型", "高表现力", "多语种", "实时交互", "情感合成",
                       "个性化声音", "噪声抑制", "长文本优化", "语音克隆"]

    # 生成模拟数据
    data = []

    for i in range(100):  # 生成100条记录
        # 基础信息
        is_voice = random.random() > 0.4  # 40%概率是语音技术
        industry_l1_val = "语音技术" if is_voice else random.choice([c for c in industry_l1 if c != "语音技术"])

        # 时间（0-60天前）
        days_ago = random.randint(0, 60)
        date_val = (datetime.now() - timedelta(days=days_ago)).strftime("%Y-%m-%d")

        # 公司信息
        company = random.choice(competitors)
        is_domestic = "国内" if company in ["科大讯飞", "字节跳动", "商汤科技", "Minimax",
                                            "百度", "腾讯", "阿里巴巴", "华为"] else "国外"

        # 重点关注逻辑：只有语音技术才填，且近14天内有概率为True
        is_important = is_voice and days_ago <= 14 and random.random() > 0.6

        # 领域标签
        domain_l1_val = random.choice(list(domain_tags.keys()))
        domain_l2_val = random.choice(domain_tags[domain_l1_val])

        # 重点标签（仅语音技术且为重点关注时）
        focus_tags = []
        if is_voice and is_important:
            focus_tags = random.sample(focus_tags_list, random.randint(1, 3))

        # 主题和内容
        if is_voice:
            subject = f"{company}发布了语音技术领域的新特性 v{random.uniform(1.0, 5.0):.1f}"
            content = "该更新主要提升了模型的响应速度，并增加了对多语种的支持。在特定场景下的表现提升了约30%。用户反馈目前较为积极，尤其是在长文本处理能力上。"
        else:
            industry_name = industry_l1_val
            subject = f"{company}发布了{industry_name}领域的新产品 v{random.uniform(1.0, 5.0):.1f}"
            content = "该产品在原有基础上进行了多项优化，提升了生成质量和效率。市场反响良好，用户使用率持续上升。"

        # URL
        urls = [f"https://news.example.com/{company.lower().replace(' ', '-')}-update-{i + 1}"]
        if random.random() > 0.7:  # 30%概率有多个URL
            urls.append(f"https://blog.{company.lower().replace(' ', '')}.com/announcement")

        # 备注
        remarks_options = ["无", "需持续跟进其API定价策略", "关注后续版本更新", "市场反应积极",
                           "竞争产品需关注", "技术路线值得借鉴", "用户反馈良好"]
        remarks = random.choice(remarks_options)

        # 构建数据行
        row = {
            "时间": date_val,
            "竞品公司": company,
            "国内/国外": is_domestic,
            "主题": subject,
            "内容": content,
            "来源链接": ", ".join(urls),
            "行业一级类别": industry_l1_val,
            "行业二级类别": random.choice(["语音合成", "语音识别"]) if is_voice else "-",
            "是否重点关注": "是" if is_important else "否",
            "重点标签": ", ".join(focus_tags) if focus_tags else "",
            "领域一级标签": domain_l1_val,
            "领域二级标签": domain_l2_val,
            "备注": remarks
        }

        data.append(row)

    # 创建DataFrame
    df = pd.DataFrame(data)

    # 按时间排序（最新的在前）
    df['时间'] = pd.to_datetime(df['时间'])
    df = df.sort_values('时间', ascending=False)
    df['时间'] = df['时间'].dt.strftime('%Y-%m-%d')

    return df


def create_excel_file(filename="行业调研数据.xlsx"):
    """
    创建Excel文件
    """
    # 生成数据
    df = generate_mock_excel_data()

    # 创建Excel写入器
    with pd.ExcelWriter(filename, engine='openpyxl') as writer:
        # 写入主数据表
        df.to_excel(writer, sheet_name='调研数据', index=False)

        # 获取工作表对象进行格式设置
        workbook = writer.book
        worksheet = writer.sheets['调研数据']

        # 设置列宽
        column_widths = {
            'A': 12,  # 时间
            'B': 15,  # 竞品公司
            'C': 10,  # 国内/国外
            'D': 40,  # 主题
            'E': 60,  # 内容
            'F': 30,  # 来源链接
            'G': 15,  # 行业一级类别
            'H': 15,  # 行业二级类别
            'I': 12,  # 是否重点关注
            'J': 20,  # 重点标签
            'K': 15,  # 领域一级标签
            'L': 20,  # 领域二级标签
            'M': 25  # 备注
        }

        for col, width in column_widths.items():
            worksheet.column_dimensions[col].width = width

        # 设置标题行样式
        from openpyxl.styles import Font, PatternFill, Alignment

        header_font = Font(bold=True, color="FFFFFF")
        header_fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
        header_alignment = Alignment(horizontal="center", vertical="center")

        for cell in worksheet[1]:
            cell.font = header_font
            cell.fill = header_fill
            cell.alignment = header_alignment

        # 冻结首行
        worksheet.freeze_panes = 'A2'

    print(f"Excel文件已生成: {filename}")
    print(f"共生成 {len(df)} 条记录")

    # 显示数据统计
    print("\n数据统计:")
    print(f"- 语音技术相关: {len(df[df['行业一级类别'] == '语音技术'])} 条")
    print(f"- 重点关注: {len(df[df['是否重点关注'] == '是'])} 条")
    print(f"- 时间范围: {df['时间'].min()} 至 {df['时间'].max()}")

    # 显示各行业分布
    industry_counts = df['行业一级类别'].value_counts()
    print("\n各行业分布:")
    for industry, count in industry_counts.items():
        print(f"- {industry}: {count} 条")


def create_csv_file(filename="行业调研数据.csv"):
    """
    创建CSV文件（备用格式）
    """
    df = generate_mock_excel_data()
    df.to_csv(filename, index=False, encoding='utf-8-sig')
    print(f"CSV文件已生成: {filename}")
    print(f"共生成 {len(df)} 条记录")


if __name__ == "__main__":

    data_dir = os.path.join('../data')
    if not os.path.exists(data_dir):
        os.makedirs(data_dir)

    # 生成Excel文件
    # create_excel_file("../data/行业调研模拟数据.xlsx")

    # 可选：生成CSV文件
    create_csv_file("../data/行业调研模拟数据.csv")

    print("\n文件生成完成！您可以将此Excel文件上传到行业调研动态信息应用中。")
