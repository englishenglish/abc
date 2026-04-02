import time
from flask import Blueprint, request, jsonify, render_template, current_app, session, has_request_context
from models.market_models import db, IndustryResearch
from services_BY_market.market_services import process_uploaded_data
from datetime import datetime, timedelta, date
import json
import requests
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
import atexit
from models.market_models import db, IndustryResearch, TechExperienceReport


market_bp = Blueprint('market', __name__)

# 1. 修改配置，明确两张表的名称
FEISHU_CONFIG = {
    'app_id': 'cli_a9c133dd0ab8d379',
    'app_secret': 'BJItli2RHxnqoLsTE2MzueXDBorXJiMH',
    'app_token': 'basrzjpJMmNGz06I17HTfoo8lAe',
    'tables': {
        '2025': '2025信息资讯',  # 静态历史数据
        '2026': '2026信息资讯',  # 动态更新数据
        'report': '技术体验报告'
    }
}

# 初始化调度器
scheduler = BackgroundScheduler()
scheduler.start()
atexit.register(lambda: scheduler.shutdown())


def get_feishu_token():
    """获取飞书API访问令牌 (保持不变)"""
    token_url = "https://open.xfchat.iflytek.com/open-apis/auth/v3/tenant_access_token/internal"
    token_headers = {"Content-Type": "application/json; charset=utf-8"}
    token_data = {
        "app_id": FEISHU_CONFIG['app_id'],
        "app_secret": FEISHU_CONFIG['app_secret']
    }
    try:
        response = requests.post(token_url, json=token_data, headers=token_headers)
        response.raise_for_status()
        return json.loads(response.text).get("tenant_access_token")
    except Exception as e:
        current_app.logger.error(f"获取token失败: {e}")
        return None


# 2. 修改提取函数，接收 target_table_name 参数
def extract_feishu_data(target_table_name):
    """从飞书表格提取指定表名的数据"""
    token = get_feishu_token()
    if not token:
        return None

    # 查找表格ID
    url = f"https://open.xfchat.iflytek.com/open-apis/bitable/v1/apps/{FEISHU_CONFIG['app_token']}/tables"
    headers = {"Authorization": f"Bearer {token}"}

    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        data = json.loads(response.text)

        if data.get('code') == 0:
            table_id = None
            # 根据传入的 target_table_name 查找对应的 table_id
            for item in data['data']['items']:
                if item['name'] == target_table_name:
                    table_id = item['table_id']
                    break

            if not table_id:
                current_app.logger.error(f"未找到表格: {target_table_name}")
                return None

            # 获取所有记录 (保持原有分页逻辑不变)
            all_records = []
            page_token = None
            while True:
                records_url = f"https://open.xfchat.iflytek.com/open-apis/bitable/v1/apps/{FEISHU_CONFIG['app_token']}/tables/{table_id}/records"
                params = {'page_size': 1000}
                if page_token:
                    params['page_token'] = page_token

                response = requests.get(records_url, headers=headers, params=params)
                response.raise_for_status()
                records_data = json.loads(response.text)

                if records_data.get('code') != 0:
                    current_app.logger.error(f"获取记录失败: {records_data.get('msg')}")
                    break

                items = records_data['data']['items']
                all_records.extend(items)

                if records_data['data'].get('has_more', False):
                    page_token = records_data['data'].get('page_token')
                else:
                    break

            # 转换为标准格式 (保持原有的字段解析逻辑)
            extracted_data = []
            for record in all_records:
                fields = record.get('fields', {})

                # --- 内部辅助函数保持不变 ---
                def extract_value(value):
                    if not value: return ""
                    if isinstance(value, dict):
                        return value.get('text') or value.get('name') or value.get('link') or str(value)
                    elif isinstance(value, list):
                        if value and isinstance(value[0], dict):
                            return [item.get('name', '') for item in value if 'name' in item]
                        return value
                    return str(value)

                def format_content(content):
                    if not content: return []
                    full_text = ""
                    if isinstance(content, list):
                        for item in content:
                            if isinstance(item, dict):
                                full_text += item.get('text', '')
                            elif isinstance(item, str):
                                full_text += item
                    elif isinstance(content, dict):
                        full_text = content.get('text', '')
                    elif isinstance(content, str):
                        full_text = content
                    return [{"text": full_text, "type": "text"}]

                def format_category(category):
                    if not category: return []
                    result = []
                    extracted = extract_value(category)
                    if isinstance(extracted, list):
                        for item in extracted:
                            if isinstance(item, dict):
                                text = item.get('name') or item.get('text') or str(item)
                                result.append({"text": str(text), "type": "text"})
                            else:
                                result.append({"text": str(item), "type": "text"})
                    elif isinstance(extracted, str) and extracted.strip():
                        if ',' in extracted:
                            for item in extracted.split(','):
                                if item.strip(): result.append({"text": item.strip(), "type": "text"})
                        else:
                            result.append({"text": extracted.strip(), "type": "text"})
                    elif extracted:
                        result.append({"text": str(extracted), "type": "text"})
                    return result

                item = {
                    "record_id": record.get('record_id', ''),
                    "时间": extract_value(fields.get("时间")),
                    "竞品公司名称": extract_value(fields.get("竞品公司名称")),
                    "竞品动态主题": extract_value(fields.get("竞品动态主题")),
                    "重点关注": extract_value(fields.get("是否需要重点关注")),
                    "调研方向一级类别范围": format_category(fields.get("调研方向一级类别范围")),
                    "主要内容": format_content(fields.get("主要内容")),
                    "调研信息详情页网址_link": extract_value(fields.get("调研信息详情页网址"))
                }

                has_data = False
                for key in ["时间", "竞品公司名称", "竞品动态主题", "重点关注", "调研方向一级类别范围", "主要内容",
                            "调研信息详情页网址_link"]:
                    if item[key] and (not isinstance(item[key], list) or len(item[key]) > 0):
                        has_data = True
                        break

                if has_data:
                    extracted_data.append(item)

            return extracted_data
        return None
    except Exception as e:
        current_app.logger.error(f"从飞书获取数据失败 ({target_table_name}): {e}")
        return None


def convert_to_standard_format(feishu_data):
    """将飞书数据转换为标准格式 (保持不变)"""
    if not feishu_data: return []
    standard_data = []
    for index, item in enumerate(feishu_data):
        time_value = item.get("时间", "")
        if time_value and isinstance(time_value, str):
            time_value = time_value.replace('.', '-')

        company_value = item.get("竞品公司名称", "未知公司")
        subject_value = item.get("竞品动态主题", "默认主题")
        content_value = ""
        content_data = item.get("主要内容", [])
        if content_data and isinstance(content_data, list) and len(content_data) > 0:
            first_item = content_data[0]
            if isinstance(first_item, dict):
                content_value = first_item.get('text', '')
            else:
                content_value = str(first_item)
        elif isinstance(content_data, str):
            content_value = content_data

        industry_l1_value = ""
        industry_data = item.get("调研方向一级类别范围", [])
        if industry_data:
            if isinstance(industry_data, list) and len(industry_data) > 0:
                first_industry = industry_data[0]
                if isinstance(first_industry, dict) and 'text' in first_industry:
                    industry_l1_value = first_industry['text']
                elif isinstance(first_industry, str):
                    industry_l1_value = first_industry

        is_important = (item.get("重点关注", "") == "是")
        urls = []
        url_data = item.get("调研信息详情页网址_link", "")
        if url_data:
            if isinstance(url_data, list):
                urls = [url for url in url_data if url and isinstance(url, str)]
            elif isinstance(url_data, str):
                urls = [url_data]

        standard_item = {
            "id": index,
            "time": time_value,
            "company": company_value,
            "subject": subject_value,
            "content": content_value,
            "urls": urls,
            "industryL1": industry_l1_value,
            "industryL2": "-",
            "isImportant": is_important,
            "domainL1": "",
            "domainL2": "",
            "remarks": "无"
        }
        standard_data.append(standard_item)

    standard_data.sort(key=lambda x: x['time'], reverse=True)
    return standard_data


def save_data_list_to_db(data_list):
    """辅助函数：将标准数据列表保存到数据库"""
    for item in data_list:
        time_str = item['time']
        if isinstance(time_str, str):
            try:
                time_obj = datetime.strptime(time_str, '%Y-%m-%d').date()
            except ValueError:
                time_obj = datetime.now().date()
        else:
            time_obj = datetime.now().date()

        research = IndustryResearch(
            time=time_obj,
            company=item['company'],
            subject=item['subject'],
            content=item['content'],
            urls=json.dumps(item['urls']),
            industry_l1=item['industryL1'],
            industry_l2=item['industryL2'],
            is_important=item['isImportant'],
            domain_l1=item['domainL1'],
            domain_l2=item['domainL2'],
            remarks=item['remarks'],
            last_sync_time=datetime.now()
        )
        db.session.add(research)


def extract_feishu_report_data(target_table_name):
    """专门用于从飞书提取【技术体验报告】数据"""
    token = get_feishu_token()
    if not token:
        return None

    url = f"https://open.xfchat.iflytek.com/open-apis/bitable/v1/apps/{FEISHU_CONFIG['app_token']}/tables"
    headers = {"Authorization": f"Bearer {token}"}

    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        data = json.loads(response.text)

        if data.get('code') == 0:
            table_id = None
            for item in data['data']['items']:
                if item['name'] == target_table_name:
                    table_id = item['table_id']
                    break

            if not table_id:
                current_app.logger.error(f"未找到表格: {target_table_name}")
                return None

            all_records = []
            page_token = None
            while True:
                records_url = f"https://open.xfchat.iflytek.com/open-apis/bitable/v1/apps/{FEISHU_CONFIG['app_token']}/tables/{table_id}/records"
                params = {'page_size': 500}
                if page_token:
                    params['page_token'] = page_token

                response = requests.get(records_url, headers=headers, params=params)
                response.raise_for_status()
                records_data = json.loads(response.text)

                if records_data.get('code') != 0:
                    break

                all_records.extend(records_data['data']['items'])
                if records_data['data'].get('has_more', False):
                    page_token = records_data['data'].get('page_token')
                else:
                    break

            # 内部辅助提取器
            def extract_val(value):
                if not value:
                    return ""
                if isinstance(value, dict):
                    return value.get('link') or value.get('text') or value.get('name') or str(value)
                elif isinstance(value, list) and len(value) > 0:
                    if isinstance(value[0], dict):
                        return ",".join([item.get('name') or item.get('text') or str(item) for item in value])
                    return str(value[0])
                return str(value)

            extracted_reports = []

            for record in all_records:
                fields = record.get('fields', {})
                item = {
                    "time": extract_val(fields.get("日期")),
                    "report_name": extract_val(fields.get("报告名称")),
                    "company": extract_val(fields.get("竞品公司名称")),
                    "product": extract_val(fields.get("竞品产品/平台")),
                    "version": extract_val(fields.get("版本")),
                    "direction": extract_val(fields.get("方向")),
                    "url": extract_val(fields.get("附件"))
                }

                # 只要有报告名称就认为是有效数据
                if item["report_name"]:
                    extracted_reports.append(item)
            return extracted_reports
        return None
    except Exception as e:
        current_app.logger.error(f"获取技术报告失败: {e}")
        return None


def save_reports_to_db(data_list):
    """保存报告数据到数据库"""
    for item in data_list:
        report = TechExperienceReport(
            time=item['time'],
            report_name=item['report_name'],
            company=item['company'],
            product=item['product'],
            version=item['version'],
            direction=item['direction'],
            url=item['url'],
            last_sync_time=datetime.now()
        )
        db.session.add(report)

# 3. 核心修改：智能同步逻辑
def sync_feishu_data():
    """同步飞书数据到数据库"""
    with current_app.app_context():
        try:
            current_app.logger.info("开始同步飞书数据...")

            # 判断同步策略
            should_sync_2025 = False

            # 检查是否有 Request 上下文 (手动触发)
            if has_request_context():
                # 检查 session 中是否已经标记了 'initialized'
                if not session.get('feishu_data_initialized'):
                    current_app.logger.info("首次进入，执行全量同步 (2025 + 2026)")
                    should_sync_2025 = True
                    session['feishu_data_initialized'] = True  # 标记为已初始化
                else:
                    current_app.logger.info("非首次进入，仅同步增量 (2026)")
                    should_sync_2025 = False
            else:
                # 如果是自动定时任务 (无 session)，默认只更新 2026 以节省资源
                # 或者可以加判断：如果数据库是空的，则全量更新
                if IndustryResearch.query.count() == 0:
                    should_sync_2025 = True
                else:
                    should_sync_2025 = False

            # --- 执行数据获取与数据库操作 ---

            # 1. 处理 2026 数据 (必须步骤)
            raw_2026 = extract_feishu_data(FEISHU_CONFIG['tables']['2026'])
            processed_2026 = convert_to_standard_format(raw_2026)

            if processed_2026 is None:
                raise Exception("2026数据获取失败")

            if should_sync_2025:
                # === 策略 A: 全量重置 ===
                # 获取 2025 数据
                raw_2025 = extract_feishu_data(FEISHU_CONFIG['tables']['2025'])
                processed_2025 = convert_to_standard_format(raw_2025)

                if processed_2025 is None:
                    raise Exception("2025数据获取失败")

                # 清空所有数据
                IndustryResearch.query.delete()

                # 写入 2025 + 2026
                save_data_list_to_db(processed_2025)
                save_data_list_to_db(processed_2026)

                count = len(processed_2025) + len(processed_2026)
                current_app.logger.info(f"全量同步完成，共 {count} 条")

            else:
                # === 策略 B: 增量更新 (只刷新 2026) ===
                start_of_2026 = date(2026, 1, 1)

                db.session.query(IndustryResearch).filter(
                    IndustryResearch.time >= start_of_2026
                ).delete()

                # 写入新的 2026 数据
                save_data_list_to_db(processed_2026)

                current_app.logger.info(f"增量同步完成，更新 2026 数据 {len(processed_2026)} 条")

            # 同步技术体验报告
            current_app.logger.info("开始同步技术体验报告...")
            raw_reports = extract_feishu_report_data(FEISHU_CONFIG['tables']['report'])

            if raw_reports is not None:
                # 清空旧报告数据，全量写入新数据
                IndustryResearch.query.session.query(TechExperienceReport).delete()
                save_reports_to_db(raw_reports)
                current_app.logger.info(f"技术报告同步完成，共更新 {len(raw_reports)} 条")
            else:
                current_app.logger.warning("技术体验报告数据获取为空，跳过更新。")

            db.session.commit()
            return True

        except Exception as e:
            db.session.rollback()
            current_app.logger.error(f"同步失败: {str(e)}")
            return False



def init_scheduler(app):
    """初始化定时任务"""
    # 每周一上午9点自动同步数据（可根据需要调整）
    trigger = CronTrigger(
        day_of_week='mon',  # 每周一
        hour=9,  # 9点
        minute=0  # 0分
    )

    scheduler.add_job(
        func=sync_feishu_data,
        trigger=trigger,
        id='weekly_feishu_sync',
        name='每周飞书数据同步',
        replace_existing=True
    )

    app.logger.info("已设置每周自动同步飞书数据任务（每周一上午9点）")


@market_bp.route('/api/market-data/refresh', methods=['POST'])
def refresh_market_data():
    """手动刷新市场数据 - 从飞书获取最新数据（保留接口，但前端不再使用）"""
    try:
        success = sync_feishu_data()
        if success:
            # 获取最新记录数
            record_count = IndustryResearch.query.count()
            return jsonify({
                'success': True,
                'message': f'成功从飞书导入 {record_count} 条数据',
                'record_count': record_count
            })
        else:
            return jsonify({'success': False, 'error': '同步失败'}), 500

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@market_bp.route('/api/market-data/last-update', methods=['GET'])
def get_last_update_time():
    """获取数据最后更新时间"""
    try:
        # 查找最新的同步时间
        latest_record = IndustryResearch.query.order_by(IndustryResearch.last_sync_time.desc()).first()
        if latest_record:
            return jsonify({
                'last_update': latest_record.last_sync_time.isoformat() if latest_record.last_sync_time else None
            })
        else:
            return jsonify({'last_update': None})
    except Exception as e:
        return jsonify({'last_update': None, 'error': str(e)}), 500


# 其他已有的路由保持不变...

# ========================================================================================================
@market_bp.route('/api/market-data/upload', methods=['POST'])
def upload_data():
    """上传Excel或JSON数据"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'success': False, 'error': '没有接收到数据'}), 400

        processed_data = process_uploaded_data(data)

        # 清空旧数据
        IndustryResearch.query.delete()

        for item in processed_data:
            # 处理时间字符串
            time_str = item['time']
            if isinstance(time_str, str):
                try:
                    # 尝试解析日期字符串
                    time_obj = datetime.strptime(time_str, '%Y-%m-%d').date()
                except ValueError:
                    # 如果解析失败，使用今天
                    time_obj = datetime.now().date()
            else:
                time_obj = datetime.now().date()

            research = IndustryResearch(
                time=time_obj,
                company=item['company'],
                subject=item['subject'],
                content=item['content'],
                urls=json.dumps(item['urls']),
                industry_l1=item['industryL1'],
                industry_l2=item['industryL2'],
                is_important=item['isImportant'],
                # 领域标签设为空字符串
                domain_l1=item['domainL1'],
                domain_l2=item['domainL2'],
                remarks=item['remarks']
            )
            db.session.add(research)

        db.session.commit()
        return jsonify({'success': True, 'message': f'成功导入 {len(processed_data)} 条数据'})

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@market_bp.route('/api/market-data', methods=['GET'])
def get_all_data():
    """获取所有数据"""
    research_data = IndustryResearch.query.order_by(IndustryResearch.time.desc()).all()
    return jsonify([item.to_dict() for item in research_data])


@market_bp.route('/api/market-data/recent-two-weeks', methods=['GET'])
def get_recent_two_weeks():
    """获取近两周动态"""
    two_weeks_ago = datetime.now().date() - timedelta(days=14)

    recent_data = IndustryResearch.query.filter(
        IndustryResearch.time >= two_weeks_ago
    ).order_by(IndustryResearch.time.desc()).all()

    return jsonify([item.to_dict() for item in recent_data])


@market_bp.route('/api/market-data/competitors', methods=['GET'])
def get_competitors():
    """获取竞品列表"""
    competitors = db.session.query(IndustryResearch.company).distinct().all()
    return jsonify([c[0] for c in competitors])


@market_bp.route('/api/market-data/categories', methods=['GET'])
def get_categories():
    """获取分类概览"""
    categories = db.session.query(IndustryResearch.industry_l1).distinct().all()
    return jsonify([c[0] for c in categories])


@market_bp.route('/api/market-data/reset', methods=['DELETE'])
def reset_data():
    """重置数据（清空）"""
    try:
        IndustryResearch.query.delete()
        db.session.commit()
        return jsonify({'success': True, 'message': '数据已重置'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@market_bp.route('/api/market-data/stats', methods=['GET'])
def get_stats():
    """获取数据统计"""
    total_count = IndustryResearch.query.count()
    voice_count = IndustryResearch.query.filter_by(industry_l1='语音技术').count()
    important_count = IndustryResearch.query.filter_by(is_important=True).count()

    return jsonify({
        'total': total_count,
        'voice_tech': voice_count,
        'important': important_count
    })


@market_bp.route('/')
def market_index():
    """Market应用主页面"""
    return render_template('market_standalone.html')


@market_bp.route('/api/market-data/reports', methods=['GET'])
def get_experience_reports():
    """获取技术体验报告列表"""
    try:
        reports = TechExperienceReport.query.order_by(TechExperienceReport.time.desc()).all()
        return jsonify([item.to_dict() for item in reports])
    except Exception as e:
        return jsonify({'error': str(e)}), 500