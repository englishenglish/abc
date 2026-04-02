# configs/unified_config.py
import os

basedir = os.path.abspath(os.path.dirname(__file__))


class Config:
    """基础配置"""
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'unified-secret-key-for-all-apps'
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or \
                              f'sqlite:///{os.path.join(basedir, "../instance", "unified_industry.db")}'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JSON_AS_ASCII = False
    CORS_HEADERS = 'Content-Type'

    # 飞书配置
    FEISHU_APP_ID = 'cli_a9c133dd0ab8d379'
    FEISHU_APP_SECRET = 'BJItli2RHxnqoLsTE2MzueXDBorXJiMH'
    FEISHU_APP_TOKEN = 'basrzjpJMmNGz06I17HTfoo8lAe'
    FEISHU_TABLE_NAME = 'AI信息资讯'


class DevelopmentConfig(Config):
    """开发环境配置"""
    DEBUG = True
    TESTING = False


class ProductionConfig(Config):
    """生产环境配置"""
    DEBUG = False
    TESTING = False


class TestingConfig(Config):
    """测试环境配置"""
    TESTING = True
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'


# 配置字典
config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}