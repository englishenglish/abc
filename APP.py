# main_app.py
from flask import Flask, render_template
from flask_cors import CORS
import os
from datetime import datetime

# 导入统一的配置
from configs.unified_config import config as UnifiedConfig

# 导入统一的 db 实例
from extensions import db

# 导入路由
from routes_BY_voice.data_routes import data_bp
from routes_BY_voice.competitor_routes import competitor_bp
from routes_BY_voice.dashboard_routes import dashboard_bp
from routes_BY_tts.api_routes import register_api_routes
from routes_BY_market.market_routes import market_bp


def create_app():
    """创建并配置Flask应用"""

    # 创建应用实例
    app = Flask(__name__)

    # 配置CORS
    CORS(app, resources={
        r"/*": {
            "origins": ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5000"],
            "methods": ["GET", "POST", "PUT", "DELETE"],
            "allow_headers": ["Content-Type"]
        }
    })

    # 选择配置环境
    env = os.environ.get('FLASK_ENV', 'development')
    config_class = UnifiedConfig[env]

    # 应用配置
    app.config.from_object(config_class)

    # 确保实例目录存在
    instance_dir = os.path.join(app.root_path, 'instance')
    os.makedirs(instance_dir, exist_ok=True)

    # 初始化统一的数据库实例
    db.init_app(app)

    # 注册蓝图
    register_blueprints(app)

    # 注册TTS API路由
    register_api_routes(app)

    # 创建数据库表
    with app.app_context():
        create_tables()

        # 初始化定时任务 - 每周自动同步飞书数据
        try:
            from routes_BY_market.market_routes import init_scheduler, sync_feishu_data
            # 首次启动时立即同步一次数据
            sync_feishu_data()
            # 设置每周定时任务
            init_scheduler(app)
            app.logger.info("飞书数据自动同步任务已初始化")
        except Exception as e:
            app.logger.error(f"初始化定时任务失败: {e}")

    # 注册错误处理
    register_error_handlers(app)

    return app


def register_blueprints(app):
    """注册所有蓝图"""

    # Voice应用蓝图
    app.register_blueprint(data_bp)
    app.register_blueprint(competitor_bp)
    app.register_blueprint(dashboard_bp)

    # Market应用蓝图 - 添加前缀避免路由冲突
    app.register_blueprint(market_bp, url_prefix='/market')


def create_tables():
    """创建所有数据库表"""
    try:
        # 创建所有表
        db.create_all()
        print("所有数据库表创建成功")

        # 初始化默认数据
        initialize_default_data()

    except Exception as e:
        print(f"数据库表创建失败: {e}")
        import traceback
        traceback.print_exc()

        # 尝试修复路径问题
        instance_dir = os.path.join('instance')
        if not os.path.exists(instance_dir):
            os.makedirs(instance_dir)
            print(f"已创建 instance 目录: {instance_dir}")
            # 重试创建表
            db.create_all()
            print("数据库表创建成功！")


def initialize_default_data():
    """初始化默认数据"""
    try:
        from models.voice_models import RadarChart

        # 使用新的 Session.get() 方法避免警告
        radar_chart = db.session.get(RadarChart, 1)

        if not radar_chart:
            # 创建默认雷达图数据
            from services_BY_voice.data_service import RadarDataService
            radar_service = RadarDataService()
            radar_service._create_default_radar_data()
            print(" 默认雷达图数据已创建")
        else:
            print("雷达图数据已存在，跳过初始化")

    except Exception as e:
        print(f"初始化默认数据失败: {e}")


def register_error_handlers(app):
    """注册错误处理器"""

    @app.errorhandler(404)
    def not_found_handler(error):
        return render_template('404.html'), 404

    @app.errorhandler(500)
    def internal_error_handler(error):
        return render_template('500.html'), 500


# 主应用路由
def register_main_routes(app):
    """注册主应用路由"""

    @app.route('/favicon.ico')
    def favicon():
        """返回空 favicon 避免 404 错误"""
        return '', 204  # 返回空内容

    @app.route('/')
    def main_index():
        """主页面 - 重定向到Voice应用"""
        return render_template('voice.html')

    @app.route('/voice')
    def main_voice_app():
        """Voice应用主页面"""
        return render_template('voice.html')

    @app.route('/tts-standalone')
    def main_tts_standalone():
        """TTS独立页面（用于iframe嵌入）"""
        return render_template('tts_standalone.html')

    @app.route('/market-standalone')
    def main_market_standalone():
        """Market独立页面（用于iframe嵌入）"""
        return render_template('market_standalone.html')

    @app.route('/main-health')
    def main_health_check():
        """健康检查端点"""
        from models.voice_models import VoiceLibrary
        from models.tts_models import SecondaryField
        from models.market_models import IndustryResearch

        try:
            # 检查Voice数据
            voice_count = VoiceLibrary.query.count()
            voice_status = 'connected'
        except Exception as e:
            voice_status = f'error: {str(e)}'
            voice_count = 0

        try:
            # 检查TTS数据
            tts_count = SecondaryField.query.count()
            tts_status = 'connected'
        except Exception as e:
            tts_status = f'error: {str(e)}'
            tts_count = 0

        try:
            # 检查Market数据
            market_count = IndustryResearch.query.count()
            market_status = 'connected'
        except Exception as e:
            market_status = f'error: {str(e)}'
            market_count = 0

        return {
            'status': 'healthy',
            'timestamp': datetime.utcnow().isoformat(),
            'services': {
                'voice': {
                    'status': voice_status,
                    'record_count': voice_count
                },
                'tts': {
                    'status': tts_status,
                    'record_count': tts_count
                },
                'market': {
                    'status': market_status,
                    'record_count': market_count
                }
            },
            'environment': os.environ.get('FLASK_ENV', 'development')
        }


# 应用工厂
app = create_app()

# 注册主路由
register_main_routes(app)

if __name__ == '__main__':
    # 启动应用
    app.run(
        host='0.0.0.0',
        port=5005,
        debug=True,
        threaded=True
    )