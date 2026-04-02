import requests
import json
from datetime import datetime


class AIInfoTableReader:
    """AI信息资讯表格读取器"""

    def __init__(self, app_token):
        self.token = self._get_token()
        self.app_token = app_token

    def _get_token(self):
        """获取API访问令牌"""
        token_url = "https://open.xfchat.iflytek.com/open-apis/auth/v3/tenant_access_token/internal"
        token_headers = {"Content-Type": "application/json; charset=utf-8"}
        token_data = {
            "app_id": "cli_a9c133dd0ab8d379",
            "app_secret": "BJItli2RHxnqoLsTE2MzueXDBorXJiMH"
        }

        try:
            response = requests.post(token_url, json=token_data, headers=token_headers)
            response.raise_for_status()
            return json.loads(response.text).get("tenant_access_token")
        except Exception as e:
            print(f"获取token失败: {e}")
            return None

    def _find_table_by_name(self, table_name):
        """根据表格名称查找表格ID"""
        url = f"https://open.xfchat.iflytek.com/open-apis/bitable/v1/apps/{self.app_token}/tables"
        headers = {"Authorization": f"Bearer {self.token}"}

        try:
            response = requests.get(url, headers=headers)
            response.raise_for_status()
            data = json.loads(response.text)

            if data.get('code') == 0:
                for item in data['data']['items']:
                    if item['name'] == table_name:
                        return item['table_id']
        except Exception as e:
            print(f"查找表格失败: {e}")

        return None

    def _get_all_records(self, table_id):
        """获取表格所有记录"""
        url = f"https://open.xfchat.iflytek.com/open-apis/bitable/v1/apps/{self.app_token}/tables/{table_id}/records"
        headers = {"Authorization": f"Bearer {self.token}"}
        all_records = []
        page_token = None

        while True:
            params = {'page_size': 100}
            if page_token:
                params['page_token'] = page_token

            try:
                response = requests.get(url, headers=headers, params=params)
                response.raise_for_status()
                data = json.loads(response.text)

                if data.get('code') != 0:
                    print(f"获取记录失败: {data.get('msg')}")
                    break

                items = data['data']['items']
                all_records.extend(items)

                if data['data'].get('has_more', False):
                    page_token = data['data'].get('page_token')
                else:
                    break

            except Exception as e:
                print(f"获取记录时出错: {e}")
                break

        return all_records

    def _extract_value(self, value):
        """提取和格式化字段值"""
        if not value:
            return ""

        if isinstance(value, dict):
            if 'text' in value:
                return value['text']
            elif 'name' in value:
                return value['name']
            elif 'link' in value:
                return value['link']
            else:
                return str(value)
        elif isinstance(value, list):
            if value and isinstance(value[0], dict):
                return [item.get('name', '') for item in value]
            return value
        else:
            return str(value) if value is not None else ""

    def _format_content(self, content):
        """格式化主要内容字段"""
        if not content:
            return []

        text_content = self._extract_value(content)
        if isinstance(text_content, list):
            text_content = ' '.join([str(item) for item in text_content])

        if text_content:
            return [{"text": str(text_content).strip(), "type": "text"}]
        return []

    def _format_category(self, category):
        """格式化调研方向一级类别范围"""
        if not category:
            return []

        result = []
        extracted = self._extract_value(category)

        if isinstance(extracted, list):
            for item in extracted:
                if isinstance(item, dict):
                    text = item.get('name') or item.get('text') or str(item)
                    result.append({"text": str(text), "type": "text"})
                else:
                    result.append({"text": str(item), "type": "text"})
        elif isinstance(extracted, str) and extracted.strip():
            # 处理逗号分隔的字符串
            if ',' in extracted:
                for item in extracted.split(','):
                    if item.strip():
                        result.append({"text": item.strip(), "type": "text"})
            else:
                result.append({"text": extracted.strip(), "type": "text"})
        elif extracted:
            result.append({"text": str(extracted), "type": "text"})

        return result

    def extract_data(self, table_name="AI信息资讯"):
        """提取指定表格的数据"""
        if not self.token:
            print("无法获取访问令牌")
            return []

        table_id = self._find_table_by_name(table_name)
        if not table_id:
            print(f"未找到表格: {table_name}")
            return []

        records = self._get_all_records(table_id)
        if not records:
            print(f"表格中没有数据: {table_name}")
            return []

        extracted_data = []

        for record in records:
            fields = record.get('fields', {})

            item = {
                "record_id": record.get('record_id', ''),
                "时间": self._extract_value(fields.get("时间")),
                "竞品公司名称": self._extract_value(fields.get("竞品公司名称")),
                "竞品动态主题": self._extract_value(fields.get("竞品动态主题")),
                "重点关注": self._extract_value(fields.get("是否需要重点关注")),
                "调研方向一级类别范围": self._format_category(fields.get("调研方向一级类别范围")),
                "主要内容": self._format_content(fields.get("主要内容")),
                "调研信息详情页网址_link": self._extract_value(fields.get("调研信息详情页网址"))
            }

            # 检查是否有有效数据（除record_id外）
            has_data = False
            for key in ["时间", "竞品公司名称", "竞品动态主题", "重点关注",
                        "调研方向一级类别范围", "主要内容", "调研信息详情页网址_link"]:
                if item[key] and (not isinstance(item[key], list) or len(item[key]) > 0):
                    has_data = True
                    break

            if has_data:
                extracted_data.append(item)

        return extracted_data

    def save_to_json(self, data, filename=None):
        """保存数据到JSON文件"""
        if not data:
            print("没有数据可保存")
            return False

        if not filename:
            # timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            # filename = f"AI信息资讯_{timestamp}.json"
            filename = "AI信息资讯.json"

        try:
            with open(filename, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
            print(f"数据已保存到 {filename}")
            return True
        except Exception as e:
            print(f"保存文件失败: {e}")
            return False


def main():
    """主函数"""
    app_token = "basrzjpJMmNGz06I17HTfoo8lAe"

    # 初始化读取器
    reader = AIInfoTableReader(app_token)

    # 提取数据
    data = reader.extract_data("AI信息资讯")

    # 保存为JSON文件
    if data:
        reader.save_to_json(data)
    else:
        print("未提取到数据")


if __name__ == "__main__":
    main()