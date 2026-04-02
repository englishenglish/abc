# 在 models/market_models.py 中修改 IndustryResearch 模型
from datetime import datetime
from extensions import db
import json


class IndustryResearch(db.Model):
    """行业调研数据模型"""
    __tablename__ = 'industry_research'

    id = db.Column(db.Integer, primary_key=True)
    time = db.Column(db.Date, nullable=False)
    company = db.Column(db.String(200), nullable=False)
    subject = db.Column(db.String(500), nullable=False)
    content = db.Column(db.Text, nullable=False)
    urls = db.Column(db.Text, nullable=True)
    industry_l1 = db.Column(db.String(100), nullable=False)
    industry_l2 = db.Column(db.String(100), nullable=True)
    is_important = db.Column(db.Boolean, default=False)
    domain_l1 = db.Column(db.String(100), nullable=True)
    domain_l2 = db.Column(db.String(100), nullable=True)
    remarks = db.Column(db.Text, nullable=True)
    # 添加最后同步时间字段
    last_sync_time = db.Column(db.DateTime, default=datetime.now)

    def to_dict(self):
        return {
            'id': self.id,
            'time': self.time.isoformat() if self.time else None,
            'company': self.company,
            'subject': self.subject,
            'content': self.content,
            'urls': json.loads(self.urls) if self.urls else [],
            'industryL1': self.industry_l1,
            'industryL2': self.industry_l2,
            'isImportant': self.is_important,
            'domainL1': self.domain_l1,
            'domainL2': self.domain_l2,
            'remarks': self.remarks,
            'lastSyncTime': self.last_sync_time.isoformat() if self.last_sync_time else None
        }


class TechExperienceReport(db.Model):
    __tablename__ = 'tech_experience_report'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    time = db.Column(db.String(50))           # 例如：'2026.03'
    report_name = db.Column(db.String(255))   # 报告名称
    company = db.Column(db.String(100))       # 竞品公司名称
    product = db.Column(db.String(100))       # 竞品产品 / 平台
    version = db.Column(db.String(100))       # 版本
    direction = db.Column(db.String(255))     # 报告方向
    url = db.Column(db.Text)                  # 来源链接
    last_sync_time = db.Column(db.DateTime, default=datetime.now, onupdate=datetime.now)

    def to_dict(self):
        return {
            'id': self.id,
            'time': self.time,
            'reportName': self.report_name,
            'company': self.company,
            'product': self.product,
            'version': self.version,
            'direction': self.direction,
            'url': self.url
        }