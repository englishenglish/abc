# models/voice_models.py
from extensions import db  # 使用统一的 db 实例
from sqlalchemy.dialects.sqlite import JSON
import json


class VoiceLibrary(db.Model):
    """音库数据模型"""
    __tablename__ = 'voice_libraries'
    # 不指定 bind_key，使用默认数据库

    # 基础信息
    id = db.Column(db.String(64), primary_key=True)
    speakerId = db.Column(db.String(64), nullable=False)
    speakerName = db.Column(db.String(128))
    productName = db.Column(db.String(128), nullable=False)
    businessName = db.Column(db.String(128))
    language = db.Column(db.String(64))
    region = db.Column(db.String(64))
    gender = db.Column(db.String(16))
    age = db.Column(db.String(16))
    style = db.Column(db.String(64))

    # 能力与数据
    abilities = db.Column(JSON)  # 存储为JSON数组
    abilityDuration = db.Column(db.Float, default=0.0)
    abilitySentences = db.Column(db.Integer, default=0)
    demoAudio = db.Column(db.String(256))
    storageUrl = db.Column(db.String(256))
    totalDuration = db.Column(db.Float, default=0.0)
    totalSentences = db.Column(db.Integer, default=0)

    # 应用与制作
    field1 = db.Column(db.String(128))
    field2 = db.Column(db.String(128))
    method = db.Column(db.String(64))
    type = db.Column(db.String(64))
    costPerHour = db.Column(db.Float, default=0.0)
    projectName = db.Column(db.String(128))
    reuse_count = db.Column(db.Integer, default=0)
    reuse_projects = db.Column(db.Text)  # 存储为JSON字符串

    # 版权与来源
    copyright = db.Column(db.String(64))
    year = db.Column(db.Integer)
    authorization = db.Column(db.String(64))
    signed = db.Column(db.String(16))
    source = db.Column(db.String(64))

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'speakerId': self.speakerId,
            'speakerName': self.speakerName,
            'productName': self.productName,
            'businessName': self.businessName,
            'language': self.language,
            'region': self.region,
            'gender': self.gender,
            'age': self.age,
            'style': self.style,
            'abilities': self.abilities or [],
            'abilityDuration': self.abilityDuration,
            'abilitySentences': self.abilitySentences,
            'demoAudio': self.demoAudio,
            'storageUrl': self.storageUrl,
            'totalDuration': self.totalDuration,
            'totalSentences': self.totalSentences,
            'field1': self.field1,
            'field2': self.field2,
            'method': self.method,
            'type': self.type,
            'costPerHour': self.costPerHour,
            'projectName': self.projectName,
            'reuse': {
                'count': self.reuse_count,
                'projects': json.loads(self.reuse_projects) if self.reuse_projects else []
            },
            'copyright': self.copyright,
            'year': self.year,
            'authorization': self.authorization,
            'signed': self.signed,
            'source': self.source
        }

    @classmethod
    def from_dict(cls, data):
        """从字典创建实例"""
        instance = cls()
        instance.id = data.get('id', '')
        instance.speakerId = data.get('speakerId', '')
        instance.speakerName = data.get('speakerName', '')
        instance.productName = data.get('productName', '')
        instance.businessName = data.get('businessName', '')
        instance.language = data.get('language', '')
        instance.region = data.get('region', '')
        instance.gender = data.get('gender', '')
        instance.age = data.get('age', '')
        instance.style = data.get('style', '')
        instance.abilities = data.get('abilities', [])
        instance.abilityDuration = data.get('abilityDuration', 0.0)
        instance.abilitySentences = data.get('abilitySentences', 0)
        instance.demoAudio = data.get('demoAudio', '')
        instance.storageUrl = data.get('storageUrl', '')
        instance.totalDuration = data.get('totalDuration', 0.0)
        instance.totalSentences = data.get('totalSentences', 0)
        instance.field1 = data.get('field1', '')
        instance.field2 = data.get('field2', '')
        instance.method = data.get('method', '')
        instance.type = data.get('type', '')
        instance.costPerHour = data.get('costPerHour', 0.0)
        instance.projectName = data.get('projectName', '')

        # 处理 reuse 字段的各种可能格式
        reuse_data = data.get('reuse', {})

        # 如果 reuse 是字符串，尝试解析或使用默认值
        if isinstance(reuse_data, str):
            if reuse_data.strip():  # 非空字符串
                # 这里可以添加字符串解析逻辑，如果需要的话
                # 暂时使用默认值
                reuse_data = {'count': 0, 'projects': []}
            else:  # 空字符串
                reuse_data = {'count': 0, 'projects': []}

        # 确保 reuse_data 是字典
        if not isinstance(reuse_data, dict):
            reuse_data = {'count': 0, 'projects': []}

        instance.reuse_count = reuse_data.get('count', 0)
        instance.reuse_projects = json.dumps(reuse_data.get('projects', []))

        instance.copyright = data.get('copyright', '')
        instance.year = data.get('year', 2023)
        instance.authorization = data.get('authorization', '')
        instance.signed = data.get('signed', '')
        instance.source = data.get('source', '')
        return instance

class CompetitorLibrary(db.Model):
    """竞品音库数据模型"""
    __tablename__ = 'competitor_libraries'
    # 不指定 bind_key，使用默认数据库

    id = db.Column(db.String(64), primary_key=True)
    company = db.Column(db.String(64), nullable=False)
    productName = db.Column(db.String(128), nullable=False)
    language = db.Column(db.String(64))
    region = db.Column(db.String(64))
    gender = db.Column(db.String(16))
    age = db.Column(db.String(16))
    style = db.Column(db.String(64))
    abilities = db.Column(JSON)  # 存储为JSON数组
    field1 = db.Column(db.String(128))
    field2 = db.Column(db.String(128))
    demoAudio = db.Column(db.String(256))

    def to_dict(self):
        return {
            'id': self.id,
            'company': self.company,
            'productName': self.productName,
            'language': self.language,
            'region': self.region,
            'gender': self.gender,
            'age': self.age,
            'style': self.style,
            'abilities': self.abilities or [],
            'field1': self.field1,
            'field2': self.field2,
            'demoAudio': self.demoAudio
        }

    @classmethod
    def from_dict(cls, data):
        instance = cls()
        instance.id = data.get('id', '')
        instance.company = data.get('company', '')
        instance.productName = data.get('productName', '')
        instance.language = data.get('language', '')
        instance.region = data.get('region', '')
        instance.gender = data.get('gender', '')
        instance.age = data.get('age', '')
        instance.style = data.get('style', '')
        instance.abilities = data.get('abilities', [])
        instance.field1 = data.get('field1', '')
        instance.field2 = data.get('field2', '')
        instance.demoAudio = data.get('demoAudio', '')
        return instance

class RadarDataset(db.Model):
    """雷达图数据集模型"""
    __tablename__ = 'radar_datasets'
    # 不指定 bind_key，使用默认数据库

    id = db.Column(db.Integer, primary_key=True)
    radar_chart_id = db.Column(db.Integer, db.ForeignKey('radar_charts.id'), nullable=False)
    label = db.Column(db.String(128), nullable=False)
    data = db.Column(JSON, nullable=False)  # 存储为JSON数组
    backgroundColor = db.Column(db.String(64))
    borderColor = db.Column(db.String(64))
    pointBackgroundColor = db.Column(db.String(64))
    pointBorderColor = db.Column(db.String(64))
    pointHoverBackgroundColor = db.Column(db.String(64))
    pointHoverBorderColor = db.Column(db.String(64))

    def to_dict(self):
        return {
            'label': self.label,
            'data': self.data,
            'backgroundColor': self.backgroundColor,
            'borderColor': self.borderColor,
            'pointBackgroundColor': self.pointBackgroundColor,
            'pointBorderColor': self.pointBorderColor,
            'pointHoverBackgroundColor': self.pointHoverBackgroundColor,
            'pointHoverBorderColor': self.pointHoverBorderColor
        }

class RadarChart(db.Model):
    """雷达图数据模型"""
    __tablename__ = 'radar_charts'
    # 不指定 bind_key，使用默认数据库

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(128), nullable=False, default='竞品对比雷达图')
    labels = db.Column(JSON, nullable=False)  # 存储为JSON数组
    datasets = db.relationship('RadarDataset', backref='radar_chart', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'labels': self.labels,
            'datasets': [dataset.to_dict() for dataset in self.datasets]
        }

    @classmethod
    def from_dict(cls, data):
        instance = cls()
        instance.name = data.get('name', '竞品对比雷达图')
        instance.labels = data.get('labels', [])
        return instance