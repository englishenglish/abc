# models/tts_models.py
from extensions import db  # 使用统一的 db 实例
from datetime import datetime
import json

class SecondaryField(db.Model):
    __tablename__ = 'secondary_fields'
    # 移除 __bind_key__ = 'tts'

    # 使用蛇形命名，与数据库标准一致
    id = db.Column(db.String(100), primary_key=True)
    primary_field = db.Column(db.String(200), nullable=False, index=True)
    secondary_field = db.Column(db.String(200), nullable=False, index=True)
    market_size = db.Column(db.Float, nullable=False, default=0)
    growth_rate = db.Column(db.Float, nullable=False, default=0)
    reserve_quantity = db.Column(db.Integer, nullable=False, default=0)
    reserve_duration = db.Column(db.Integer, nullable=False, default=0)
    leading_status = db.Column(db.String(50), nullable=False, default='持平')
    user_demand = db.Column(db.Text, default='')
    user_demand_file_description = db.Column(db.Text, default='')
    has_data_gap = db.Column(db.Boolean, default=False)
    acquisition_channels = db.Column(db.Text, default='[]')
    dataset_links = db.Column(db.Text, default='')
    dataset_links_file_description = db.Column(db.Text, default='')

    # 时间戳
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    hot_sources = db.relationship('HotSource', backref='secondary_field', cascade='all, delete-orphan', lazy='dynamic')
    competitors = db.relationship('Competitor', backref='secondary_field', cascade='all, delete-orphan', lazy='dynamic')

    def to_dict(self):
        """转换为前端使用的驼峰命名格式"""
        result = {
            'id': self.id,
            'primaryField': self.primary_field,
            'secondaryField': self.secondary_field,
            'marketSize': self.market_size,
            'growthRate': self.growth_rate,
            'leadingStatus': self.leading_status,
            'reserveQuantity': self.reserve_quantity,
            'reserveDuration': self.reserve_duration,
            'userDemand': self.user_demand,
            'userDemandFileDescription': self.user_demand_file_description,
            'hotSources': [source.to_dict() for source in self.hot_sources],
            'competitors': [competitor.to_dict() for competitor in self.competitors],
            'hasDataGap': self.has_data_gap,
            'acquisitionChannels': json.loads(self.acquisition_channels),
            'datasetLinks': self.dataset_links,
            'datasetLinksFileDescription': self.dataset_links_file_description,
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'updatedAt': self.updated_at.isoformat() if self.updated_at else None
        }

        return result

    def from_dict(self, data):
        """从前端的驼峰命名格式转换"""
        field_mapping = {
            'primaryField': 'primary_field',
            'secondaryField': 'secondary_field',
            'marketSize': 'market_size',
            'growthRate': 'growth_rate',
            'reserveQuantity': 'reserve_quantity',
            'reserveDuration': 'reserve_duration',
            'leadingStatus': 'leading_status',
            'userDemand': 'user_demand',
            'userDemandFileDescription': 'user_demand_file_description',
            'hasDataGap': 'has_data_gap',
            'datasetLinks': 'dataset_links',
            'datasetLinksFileDescription': 'dataset_links_file_description'
        }

        for frontend_field, backend_field in field_mapping.items():
            if frontend_field in data:
                value = data[frontend_field]

                # 类型转换处理
                if frontend_field in ['marketSize', 'growthRate']:
                    # 浮点数字段
                    try:
                        value = float(value) if value is not None and value != '' else 0.0
                    except (TypeError, ValueError):
                        value = 0.0
                elif frontend_field in ['reserveQuantity', 'reserveDuration']:
                    # 整数字段
                    try:
                        value = int(value) if value is not None and value != '' else 0
                    except (TypeError, ValueError):
                        value = 0
                elif frontend_field == 'hasDataGap':
                    # 布尔字段
                    if isinstance(value, str):
                        value = value.lower() == 'true'
                    else:
                        value = bool(value)

                setattr(self, backend_field, value)

        # 特殊处理 acquisitionChannels
        if 'acquisitionChannels' in data:
            if isinstance(data['acquisitionChannels'], list):
                self.acquisition_channels = json.dumps(data['acquisitionChannels'], ensure_ascii=False)
            else:
                self.acquisition_channels = '[]'

        return self

class HotSource(db.Model):
    __tablename__ = 'hot_sources'
    # 移除 __bind_key__ = 'tts'

    id = db.Column(db.Integer, primary_key=True)
    secondary_field_id = db.Column(db.String(100), db.ForeignKey('secondary_fields.id'), nullable=False)
    name = db.Column(db.String(200), nullable=False)
    demo_text = db.Column(db.Text, nullable=False)  # 数据库使用蛇形命名
    description = db.Column(db.Text, default='')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        result = {
            'name': self.name,
            'demoText': self.demo_text,  # 前端使用驼峰命名
            'description': self.description
        }
        return result

class Competitor(db.Model):
    __tablename__ = 'competitors'
    # 移除 __bind_key__ = 'tts'

    id = db.Column(db.Integer, primary_key=True)
    secondary_field_id = db.Column(db.String(100), db.ForeignKey('secondary_fields.id'), nullable=False)
    name = db.Column(db.String(200), nullable=False)
    layout_count = db.Column(db.Integer, nullable=False, default=0)  # 蛇形命名
    library_name = db.Column(db.String(200), nullable=False)  # 蛇形命名
    demo_text = db.Column(db.Text, nullable=False)  # 蛇形命名
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    partnerships = db.relationship('Partnership', backref='competitor', cascade='all, delete-orphan', lazy='dynamic')

    def to_dict(self):
        result = {
            'name': self.name,
            'layoutCount': self.layout_count,  # 前端使用驼峰命名
            'libraryName': self.library_name,  # 前端使用驼峰命名
            'demoText': self.demo_text,  # 前端使用驼峰命名
            'partnerships': [partnership.to_dict() for partnership in self.partnerships]
        }
        return result

class Partnership(db.Model):
    __tablename__ = 'partnerships'
    # 移除 __bind_key__ = 'tts'

    id = db.Column(db.Integer, primary_key=True)
    competitor_id = db.Column(db.Integer, db.ForeignKey('competitors.id'), nullable=False)
    company = db.Column(db.String(200), nullable=False)
    details = db.Column(db.Text, nullable=False)
    file_description = db.Column(db.Text, default='')  # 数据库使用蛇形命名
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'company': self.company,
            'details': self.details,
            'fileDescription': self.file_description  # 前端使用驼峰命名
        }