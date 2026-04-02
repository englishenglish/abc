import json
from models.voice_models import db, VoiceLibrary, CompetitorLibrary, RadarChart, RadarDataset
from typing import List, Dict, Any, Optional


class DataService:
    """数据服务基类（现在使用数据库）"""

    def __init__(self, model):
        self.model = model


class VoiceDataService(DataService):
    """音库数据服务"""

    def __init__(self):
        super().__init__(VoiceLibrary)

    def get_all_voice_libraries(self) -> List[VoiceLibrary]:
        """获取所有音库数据"""
        return self.model.query.all()

    def get_voice_library_by_id(self, library_id: str) -> Optional[VoiceLibrary]:
        """根据ID获取音库"""
        return self.model.query.get(library_id)

    def save_voice_library(self, library_data: Dict[str, Any]) -> VoiceLibrary:
        """保存音库数据（新增或更新）"""
        try:
            # 检查是否存在
            existing = self.get_voice_library_by_id(library_data.get('id'))

            if existing:
                # 更新现有数据
                print("=== 更新现有数据 ===")
                for key, value in library_data.items():
                    if key == 'reuse':
                        # 处理 reuse 字段的各种格式
                        if isinstance(value, dict):
                            existing.reuse_count = value.get('count', 0)
                            existing.reuse_projects = json.dumps(value.get('projects', []))
                        elif isinstance(value, str) and value.strip():
                            # 如果是非空字符串，可以尝试解析
                            # 暂时使用默认值
                            existing.reuse_count = 0
                            existing.reuse_projects = json.dumps([])
                        else:
                            # 空字符串或其他类型，使用默认值
                            existing.reuse_count = 0
                            existing.reuse_projects = json.dumps([])
                    elif hasattr(existing, key):
                        # 确保数值类型正确
                        if key in ['abilityDuration', 'totalDuration', 'costPerHour']:
                            try:
                                setattr(existing, key, float(value) if value else 0.0)
                            except (ValueError, TypeError):
                                setattr(existing, key, 0.0)
                        elif key in ['abilitySentences', 'totalSentences', 'year']:
                            try:
                                setattr(existing, key, int(value) if value else 0)
                            except (ValueError, TypeError):
                                setattr(existing, key, 0)
                        else:
                            setattr(existing, key, value)
                library = existing
            else:
                # 新增数据
                print("=== 新增数据 ===")
                # 确保有ID
                if not library_data.get('id'):
                    library_data['id'] = 'T' + str(len(self.get_all_voice_libraries()) + 1000)

                library = VoiceLibrary.from_dict(library_data)
                db.session.add(library)

            db.session.commit()
            return library

        except Exception as e:
            print(f"保存音库数据时出错: {e}")
            db.session.rollback()
            raise

    def delete_voice_library(self, library_id: str) -> bool:
        """删除音库数据"""
        library = self.get_voice_library_by_id(library_id)
        if library:
            db.session.delete(library)
            db.session.commit()
            return True
        return False


class CompetitorDataService(DataService):
    """竞品数据服务"""

    def __init__(self):
        super().__init__(CompetitorLibrary)

    def get_all_competitor_libraries(self) -> List[CompetitorLibrary]:
        """获取所有竞品音库数据"""
        return self.model.query.all()

    def get_competitor_library_by_id(self, library_id: str) -> Optional[CompetitorLibrary]:
        """根据ID获取竞品音库"""
        return self.model.query.get(library_id)

    def save_competitor_library(self, library_data: Dict[str, Any]) -> CompetitorLibrary:
        """保存竞品音库数据（新增或更新）"""
        existing = self.get_competitor_library_by_id(library_data.get('id'))

        if existing:
            # 更新现有数据
            for key, value in library_data.items():
                if hasattr(existing, key):
                    setattr(existing, key, value)
            library = existing
        else:
            # 新增数据
            library = CompetitorLibrary.from_dict(library_data)
            db.session.add(library)

        db.session.commit()
        return library


class RadarDataService:
    """雷达图数据服务"""

    def get_radar_data(self, chart_id=1) -> RadarChart:
        """获取雷达图数据，默认获取ID为1的图表"""
        # radar_chart = RadarChart.query.get(chart_id)
        # 使用新的 Session.get() 方法
        radar_chart = db.session.get(RadarChart, chart_id)
        if not radar_chart:
            # 如果不存在，创建默认雷达图数据
            radar_chart = self._create_default_radar_data()
        return radar_chart

    def _create_default_radar_data(self) -> RadarChart:
        """创建默认雷达图数据"""

        radar_chart = RadarChart(
            name='竞品对比雷达图',
            labels=['音库总数量', '语种音库数量', '语种地域音库数量', '一级应用领域音库数量', '二级应用领域音库数量',
                    '情感能力音库数量']
        )

        datasets_data = []  # todo：雷达图预设数据集，这里设置为空，根据实际需求添加数据

        for dataset_data in datasets_data:
            dataset = RadarDataset(
                radar_chart=radar_chart,
                label=dataset_data['label'],
                data=dataset_data['data'],
                backgroundColor=dataset_data['backgroundColor'],
                borderColor=dataset_data['borderColor'],
                pointBackgroundColor=dataset_data['pointBackgroundColor'],
                pointBorderColor=dataset_data['pointBorderColor'],
                pointHoverBackgroundColor=dataset_data['pointHoverBackgroundColor'],
                pointHoverBorderColor=dataset_data['pointHoverBorderColor']
            )
            db.session.add(dataset)

        db.session.add(radar_chart)
        db.session.commit()
        return radar_chart

    def save_radar_data(self, radar_data: Dict[str, Any]) -> RadarChart:
        """保存雷达图数据"""
        chart_id = radar_data.get('id', 1)
        radar_chart = RadarChart.query.get(chart_id)

        if radar_chart:
            # 更新现有雷达图
            radar_chart.name = radar_data.get('name', radar_chart.name)
            radar_chart.labels = radar_data.get('labels', radar_chart.labels)

            # 删除旧的数据集
            for dataset in radar_chart.datasets:
                db.session.delete(dataset)

            # 添加新的数据集
            for dataset_data in radar_data.get('datasets', []):
                dataset = RadarDataset(
                    radar_chart=radar_chart,
                    label=dataset_data['label'],
                    data=dataset_data['data'],
                    backgroundColor=dataset_data.get('backgroundColor'),
                    borderColor=dataset_data.get('borderColor'),
                    pointBackgroundColor=dataset_data.get('pointBackgroundColor'),
                    pointBorderColor=dataset_data.get('pointBorderColor'),
                    pointHoverBackgroundColor=dataset_data.get('pointHoverBackgroundColor'),
                    pointHoverBorderColor=dataset_data.get('pointHoverBorderColor')
                )
                db.session.add(dataset)
        else:
            # 创建新的雷达图
            radar_chart = RadarChart.from_dict(radar_data)
            db.session.add(radar_chart)

            # 添加数据集
            for dataset_data in radar_data.get('datasets', []):
                dataset = RadarDataset(
                    radar_chart=radar_chart,
                    label=dataset_data['label'],
                    data=dataset_data['data'],
                    backgroundColor=dataset_data.get('backgroundColor'),
                    borderColor=dataset_data.get('borderColor'),
                    pointBackgroundColor=dataset_data.get('pointBackgroundColor'),
                    pointBorderColor=dataset_data.get('pointBorderColor'),
                    pointHoverBackgroundColor=dataset_data.get('pointHoverBackgroundColor'),
                    pointHoverBorderColor=dataset_data.get('pointHoverBorderColor')
                )
                db.session.add(dataset)

        db.session.commit()
        return radar_chart


# todo：新添加
class DynamicRadarDataService:
    """动态雷达图数据服务 - 基于实际数据计算"""

    def __init__(self):
        self.voice_service = VoiceDataService()
        self.competitor_service = CompetitorDataService()

    def calculate_radar_data(self):
        """基于数据库中的实际数据计算雷达图"""
        our_data = self.voice_service.get_all_voice_libraries()
        competitor_data = self.competitor_service.get_all_competitor_libraries()

        # 计算我方数据指标
        our_metrics = self._calculate_metrics(our_data)

        # 按公司分组计算竞品指标
        competitor_metrics = {}
        for company in set([c.company for c in competitor_data]):
            company_data = [c for c in competitor_data if c.company == company]
            competitor_metrics[company] = self._calculate_metrics(company_data)

        # 构建雷达图数据
        labels = ['音库数量', '多语言支持', '地域覆盖', '应用领域', '音色风格', '高级能力']

        datasets = [
            {
                'label': '讯飞 (我方)',
                'data': our_metrics,
                'backgroundColor': 'rgba(79, 70, 229, 0.2)',
                'borderColor': 'rgba(79, 70, 229, 1)',
                'pointBackgroundColor': 'rgba(79, 70, 229, 1)',
                'pointBorderColor': '#fff',
                'pointHoverBackgroundColor': '#fff',
                'pointHoverBorderColor': 'rgba(79, 70, 229, 1)'
            }
        ]

        # 为每个竞品公司添加数据集
        colors = [
            ('rgba(59, 130, 246, 0.2)', 'rgba(59, 130, 246, 1)'),
            ('rgba(249, 115, 22, 0.2)', 'rgba(249, 115, 22, 1)'),
            ('rgba(14, 165, 233, 0.2)', 'rgba(14, 165, 233, 1)'),
            ('rgba(34, 197, 94, 0.2)', 'rgba(34, 197, 94, 1)'),
            ('rgba(234, 179, 8, 0.2)', 'rgba(234, 179, 8, 1)')
        ]

        for i, (company, metrics) in enumerate(competitor_metrics.items()):
            if i < len(colors):
                bg_color, border_color = colors[i]
                datasets.append({
                    'label': company,
                    'data': metrics,
                    'backgroundColor': bg_color,
                    'borderColor': border_color,
                    'pointBackgroundColor': border_color,
                    'pointBorderColor': '#fff',
                    'pointHoverBackgroundColor': '#fff',
                    'pointHoverBorderColor': border_color
                })

        return {
            'labels': labels,
            'datasets': datasets
        }

    def _calculate_metrics(self, data):
        """计算单个数据集的指标"""
        if not data:
            return [0, 0, 0, 0, 0, 0]

        # 音库数量 (标准化到0-100)
        count_score = min(len(data) * 10, 100)

        # 多语言支持
        languages = len(set([item.language for item in data if item.language]))
        language_score = min(languages * 25, 100)

        # 地域覆盖
        regions = len(set([item.region for item in data if item.region]))
        region_score = min(regions * 20, 100)

        # 应用领域
        fields = len(set([item.field1 for item in data if item.field1]))
        field_score = min(fields * 15, 100)

        # 音色风格
        styles = len(set([item.style for item in data if item.style]))
        style_score = min(styles * 12, 100)

        # 高级能力
        ability_items = [item for item in data if item.abilities and len(item.abilities) > 0]
        ability_score = min((len(ability_items) / len(data)) * 100, 100) if data else 0

        return [count_score, language_score, region_score, field_score, style_score, ability_score]
