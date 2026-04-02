import requests
import json

# === 1. 配置信息 (使用你提供的真实配置) ===
FEISHU_CONFIG = {
    'app_id': 'cli_a9c133dd0ab8d379',
    'app_secret': 'BJItli2RHxnqoLsTE2MzueXDBorXJiMH',
    'app_token': 'basrzjpJMmNGz06I17HTfoo8lAe',
    'table_name': 'AI信息资讯'
}


# === 2. 辅助函数 ===
def get_feishu_token():
    """获取 Token"""
    token_url = "https://open.xfchat.iflytek.com/open-apis/auth/v3/tenant_access_token/internal"
    token_headers = {"Content-Type": "application/json; charset=utf-8"}
    token_data = {
        "app_id": FEISHU_CONFIG['app_id'],
        "app_secret": FEISHU_CONFIG['app_secret']
    }
    try:
        print("正在获取 Token...")
        response = requests.post(token_url, json=token_data, headers=token_headers)
        response.raise_for_status()
        token = json.loads(response.text).get("tenant_access_token")
        print("Token 获取成功")
        return token
    except Exception as e:
        print(f"Token 获取失败: {e}")
        return None


def test_fetch_and_parse():
    """核心测试逻辑"""
    token = get_feishu_token()
    if not token:
        return

    headers = {"Authorization": f"Bearer {token}"}

    # A. 获取 Table ID
    print(f"正在查找表格: {FEISHU_CONFIG['table_name']}...")
    url_tables = f"https://open.xfchat.iflytek.com/open-apis/bitable/v1/apps/{FEISHU_CONFIG['app_token']}/tables"
    try:
        resp = requests.get(url_tables, headers=headers)
        data = resp.json()

        table_id = None
        if data.get('code') == 0:
            for item in data['data']['items']:
                if item['name'] == FEISHU_CONFIG['table_name']:
                    table_id = item['table_id']
                    break

        if not table_id:
            print("错误：未找到指定名称的表格")
            return

        print(f"找到表格 ID: {table_id}")

        # B. 获取记录 (只取前 5 条用于测试)
        print("正在获取记录...")
        url_records = f"https://open.xfchat.iflytek.com/open-apis/bitable/v1/apps/{FEISHU_CONFIG['app_token']}/tables/{table_id}/records"
        params = {'page_size': 5}

        resp_records = requests.get(url_records, headers=headers, params=params)
        records_data = resp_records.json()

        items = records_data['data']['items']
        print(f"成功获取 {len(items)} 条记录，开始解析...\n")
        print("=" * 60)

        # C. 验证解析逻辑
        for index, record in enumerate(items):
            fields = record.get('fields', {})
            company = "未知公司"

            # 获取公司名（为了方便识别数据）
            comp_field = fields.get("竞品公司名称")
            if isinstance(comp_field, dict):
                company = comp_field.get('name', '')
            elif isinstance(comp_field, str):
                company = comp_field

            # === 重点：查看“主要内容”的原始结构 ===
            raw_content = fields.get("主要内容")

            print("zhuyao:",fields.get("主要内容"))

            # === 重点：应用我们的新解析逻辑 ===
            extracted_text = ""
            if raw_content:
                if isinstance(raw_content, list):
                    # 专门提取 text 并拼接
                    for part in raw_content:
                        if isinstance(part, dict):
                            extracted_text += part.get('text', '')
                        elif isinstance(part, str):
                            extracted_text += part
                elif isinstance(raw_content, str):
                    extracted_text = raw_content

            # === 打印对比结果 ===
            if extracted_text:  # 只打印有内容的
                print(f"【记录 {index + 1}】 公司: {company}")
                print(f"--- [原始数据结构] (JSON): ---")
                print(json.dumps(raw_content, ensure_ascii=False))
                print(f"--- [解析后文本] (保留换行): ---")
                print(extracted_text)
                print(f"--- [解析结束] ---\n")
                print("=" * 60)
            else:
                print(f"【记录 {index + 1}】 {company} - 无主要内容，跳过。\n")

    except Exception as e:
        print(f"请求发生错误: {e}")


if __name__ == "__main__":
    test_fetch_and_parse()