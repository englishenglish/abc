import requests
import json
import os
from datetime import datetime


class AIInfoTableReader:
    """AI信息资讯表格读取器"""

    def __init__(self, app_token):
        self.token = self.get_token()
        self.app_token = app_token
        self.base_url = "https://open.xfchat.iflytek.com/open-apis/bitable/v1"

    def get_token(self):
        """
        获取多维表格读取权限的token
        """
        token_url = "https://open.xfchat.iflytek.com/open-apis/auth/v3/tenant_access_token/internal"
        token_headers = {"Content-Type": "application/json; charset=utf-8"}
        token_data = {"app_id": "cli_a9c133dd0ab8d379", "app_secret": "BJItli2RHxnqoLsTE2MzueXDBorXJiMH"}
        response = requests.post(token_url, json=token_data, headers=token_headers)
        token = json.loads(response.text).get("tenant_access_token")

        return token

    def get_all_tables(self):
        """
        获取所有表格信息
        """
        url = f"{self.base_url}/apps/{self.app_token}/tables"

        headers = {
            "Authorization": "Bearer " + self.token,
        }

        try:
            response = requests.get(url, headers=headers)
            response.raise_for_status()
            data = json.loads(response.text)

            if data.get('code') != 0:
                print(f"获取表格失败: {data.get('msg')}")
                return []

            tables = []
            for item in data['data']['items']:
                tables.append({
                    'name': item['name'],
                    "table_id": item["table_id"]
                })

            return tables
        except Exception as e:
            print(f"获取表格信息时出错: {e}")
            return []

    def find_table_by_name(self, table_name):
        """
        根据表格名称查找表格
        """
        tables = self.get_all_tables()
        for table in tables:
            if table['name'] == table_name:
                return table['table_id']
        return None

    def get_table_fields(self, table_id):
        """
        获取表格字段信息
        """
        url = f"{self.base_url}/apps/{self.app_token}/tables/{table_id}/fields"

        headers = {
            "Authorization": "Bearer " + self.token,
        }

        try:
            response = requests.get(url, headers=headers)
            response.raise_for_status()
            data = json.loads(response.text)

            if data.get('code') != 0:
                print(f"获取字段失败: {data.get('msg')}")
                return []

            fields = []
            for field in data['data']['items']:
                field_info = {
                    'field_id': field.get('field_id'),
                    'field_name': field.get('field_name'),
                    'type': field.get('type'),
                    'property': field.get('property', {})
                }
                fields.append(field_info)

            return fields
        except Exception as e:
            print(f"获取字段信息时出错: {e}")
            return []

    def get_all_table_records(self, table_id):
        """
        获取表格所有记录（自动处理分页）
        """
        all_records = []
        page_token = None
        has_more = True

        while has_more:
            records, page_token, has_more = self.get_table_records(table_id, page_token=page_token)
            all_records.extend(records)

        return all_records

    def get_table_records(self, table_id, page_size=100, page_token=None):
        """
        获取表格记录（分页）
        """
        url = f"{self.base_url}/apps/{self.app_token}/tables/{table_id}/records"

        params = {'page_size': page_size}
        if page_token:
            params['page_token'] = page_token

        headers = {
            "Authorization": "Bearer " + self.token,
        }

        try:
            response = requests.get(url, headers=headers, params=params)
            response.raise_for_status()
            data = json.loads(response.text)

            if data.get('code') != 0:
                print(f"获取记录失败: {data.get('msg')}")
                return [], None, False

            items = data['data']['items']
            has_more = data['data'].get('has_more', False)
            next_page_token = data['data'].get('page_token', None)

            return items, next_page_token, has_more
        except Exception as e:
            print(f"获取记录时出错: {e}")
            return [], None, False

    def extract_ai_info_data(self, table_name="AI信息资讯"):
        """
        专门提取AI信息资讯表格的指定字段数据
        """
        # 查找表格
        table_id = self.find_table_by_name(table_name)
        if not table_id:
            print(f"未找到名为 '{table_name}' 的表格")
            return []

        # 获取所有记录
        records = self.get_all_table_records(table_id)
        if not records:
            print(f"表格 '{table_name}' 中没有数据")
            return []

        # 提取指定字段
        extracted_data = []

        for record in records:
            record_id = record.get('record_id', '')
            fields = record.get('fields', {})

            # 构建提取的数据结构
            item = {
                "record_id": record_id,
                "时间": self._extract_field_value(fields, "时间"),
                "竞品公司名称": self._extract_field_value(fields, "竞品公司名称"),
                "竞品动态主题": self._extract_field_value(fields, "竞品动态主题"),
                "重点关注": self._extract_field_value(fields, "是否需要重点关注"),
                "主要内容": self._format_content(fields.get("主要内容", "")),
                "调研方向一级类别范围": self._format_category(fields.get("调研方向一级类别范围", "")),
                "调研信息详情页网址_link": self._extract_url(fields.get("调研信息详情页网址", ""))
            }

            # 过滤掉完全为空的数据（除record_id外）
            if self._is_valid_item(item):
                extracted_data.append(item)

        return extracted_data

    def _extract_field_value(self, fields, field_name):
        """
        提取字段值，处理不同类型的数据
        """
        value = fields.get(field_name, "")

        if isinstance(value, dict):
            # 处理文本类型
            if 'text' in value:
                return value['text']
            # 处理超链接类型
            elif 'link' in value:
                return value.get('link', '')
            # 处理单选类型
            elif 'name' in value:
                return value.get('name', '')
            else:
                # 返回字典的字符串表示
                return str(value)
        elif isinstance(value, list):
            # 处理多选类型
            if len(value) > 0 and isinstance(value[0], dict):
                # 如果是选项列表，提取名称
                names = [item.get('name', '') for item in value]
                return names
            else:
                return value
        else:
            return str(value) if value is not None else ""

    def _format_content(self, content):
        """
        格式化主要内容字段
        """
        if not content:
            return []

        if isinstance(content, dict) and 'text' in content:
            # 如果已经是结构化数据
            return [{"text": content['text'], "type": "text"}]
        elif isinstance(content, str) and content.strip():
            # 如果是字符串，转换为结构化格式
            return [{"text": content.strip(), "type": "text"}]
        else:
            return []

    def _format_category(self, category):
        """
        格式化调研方向一级类别范围字段
        """
        if not category:
            return []

        if isinstance(category, list):
            # 处理多选列表
            result = []
            for item in category:
                if isinstance(item, dict):
                    if 'name' in item:
                        result.append({"text": item['name'], "type": "text"})
                    elif 'text' in item:
                        result.append({"text": item['text'], "type": "text"})
                    else:
                        result.append({"text": str(item), "type": "text"})
                else:
                    result.append({"text": str(item), "type": "text"})
            return result
        elif isinstance(category, dict):
            # 处理单个选择
            if 'name' in category:
                return [{"text": category['name'], "type": "text"}]
            elif 'text' in category:
                return [{"text": category['text'], "type": "text"}]
            else:
                return [{"text": str(category), "type": "text"}]
        elif isinstance(category, str) and category.strip():
            # 如果是字符串，按逗号分割
            if ',' in category:
                items = [item.strip() for item in category.split(',') if item.strip()]
                return [{"text": item, "type": "text"} for item in items]
            else:
                return [{"text": category.strip(), "type": "text"}]
        else:
            return []

    def _extract_url(self, url_field):
        """
        提取URL链接
        """
        if not url_field:
            return ""

        if isinstance(url_field, dict):
            # 处理超链接类型
            if 'link' in url_field:
                return url_field['link']
            elif 'text' in url_field:
                # 检查text是否是URL
                text = url_field['text']
                if text.startswith(('http://', 'https://')):
                    return text
                else:
                    return ""
            else:
                return str(url_field)
        elif isinstance(url_field, str):
            if url_field.startswith(('http://', 'https://')):
                return url_field
            else:
                return ""
        else:
            return ""

    def _is_valid_item(self, item):
        """
        检查数据项是否有效（除record_id外至少有一个非空字段）
        """
        # 检查除record_id外的字段
        for key, value in item.items():
            if key != "record_id":
                if value:
                    # 如果是列表，检查是否为空
                    if isinstance(value, list):
                        if len(value) > 0:
                            return True
                    # 如果是字符串，检查是否非空
                    elif isinstance(value, str) and value.strip():
                        return True
                    # 其他类型，只要有值就认为有效
                    elif value:
                        return True
        return False

    def save_to_json(self, data, filename=None):
        """
        将数据保存为JSON文件
        """
        if not data:
            print("没有数据可保存")
            return False

        if filename is None:
            # 生成默认文件名
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"AI信息资讯_{timestamp}.json"

        try:
            with open(filename, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            print(f"数据已保存到 {filename}")
            print(f"共保存了 {len(data)} 条记录")
            return True
        except Exception as e:
            print(f"保存文件时出错: {e}")
            return False

    def display_summary(self, data):
        """
        显示数据摘要
        """
        if not data:
            print("没有数据可显示")
            return

        print(f"共提取 {len(data)} 条记录")
        print("=" * 80)

        # 显示前几条记录作为预览
        preview_count = min(3, len(data))
        print(f"前 {preview_count} 条记录预览:")
        print("-" * 80)

        for i, item in enumerate(data[:preview_count], 1):
            print(f"记录 {i}:")
            print(f"  record_id: {item.get('record_id', 'N/A')}")
            print(f"  时间: {item.get('时间', 'N/A')}")
            print(f"  竞品公司名称: {item.get('竞品公司名称', 'N/A')}")
            print(f"  竞品动态主题: {item.get('竞品动态主题', 'N/A')[:50]}...")  # 截断长文本
            print(f"  重点关注: {item.get('重点关注', 'N/A')}")

            # 处理类别范围
            categories = item.get('调研方向一级类别范围', [])
            if categories:
                category_texts = [cat.get('text', '') for cat in categories]
                print(f"  调研方向一级类别范围: {', '.join(category_texts)}")
            else:
                print(f"  调研方向一级类别范围: 无")

            # 处理主要内容
            contents = item.get('主要内容', [])
            if contents and len(contents) > 0:
                content_preview = contents[0].get('text', '')[:50] + "..."
                print(f"  主要内容: {content_preview}")
            else:
                print(f"  主要内容: 无")

            print(f"  调研信息详情页网址: {item.get('调研信息详情页网址_link', 'N/A')}")
            print()


def read_ai_info_table(app_token):
    """
    主函数：读取AI信息资讯表格并生成JSON文件
    """
    # 初始化读取器
    reader = AIInfoTableReader(app_token)

    # 显示所有表格（用于确认）
    tables = reader.get_all_tables()
    print("发现以下表格:")
    for table in tables:
        print(f"  - {table['name']} (ID: {table['table_id']})")

    print("\n" + "=" * 60)
    print("开始提取 'AI信息资讯' 表格数据...")

    # 提取数据
    data = reader.extract_ai_info_data("AI信息资讯")

    if not data:
        print("没有提取到数据")
        return

    # 显示摘要
    reader.display_summary(data)

    # 保存为JSON文件
    reader.save_to_json(data)

    return data


if __name__ == '__main__':
    # 你的多维表格token
    app_token = "basrzjpJMmNGz06I17HTfoo8lAe"

    # 读取AI信息资讯表格
    data = read_ai_info_table(app_token)

    # 打印完整的JSON（可以复制到文件）
    if data:
        print("\n" + "=" * 60)
        print("完整的JSON数据:")
        print(json.dumps(data, ensure_ascii=False, indent=2)[:1000] + "..." if len(json.dumps(data)) > 1000 else "")

        # 也可以直接输出到文件
        # with open("AI信息资讯_data.json", "w", encoding="utf-8") as f:
        #     json.dump(data, f, ensure_ascii=False, indent=2)