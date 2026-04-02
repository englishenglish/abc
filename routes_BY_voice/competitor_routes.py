from flask import Blueprint, jsonify, request
from services_BY_voice.data_service import CompetitorDataService
from models.voice_models import db

# 创建蓝图
competitor_bp = Blueprint('competitor', __name__)
competitor_service = CompetitorDataService()  # 移除参数


@competitor_bp.route('/api/competitor-data', methods=['GET'])
def get_competitor_data():
    """获取所有竞品音库数据"""
    try:
        libraries = competitor_service.get_all_competitor_libraries()
        return jsonify([library.to_dict() for library in libraries])
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@competitor_bp.route('/api/competitor-data/<library_id>', methods=['GET'])
def get_competitor_data_by_id(library_id):
    """根据ID获取竞品音库数据"""
    try:
        library = competitor_service.get_competitor_library_by_id(library_id)
        if library:
            return jsonify(library.to_dict())
        else:
            return jsonify({'error': '竞品音库未找到'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@competitor_bp.route('/api/save-competitor-data', methods=['POST'])
def save_competitor_data():
    """保存竞品音库数据（新增或更新）"""
    try:
        library_data = request.get_json()
        if not library_data:
            return jsonify({'error': '无效的请求数据'}), 400

        saved_library = competitor_service.save_competitor_library(library_data)
        return jsonify(saved_library.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500