from flask import Blueprint, jsonify, request
from services_BY_voice.data_service import VoiceDataService
from models.voice_models import db

# 创建蓝图
data_bp = Blueprint('data', __name__)
data_service = VoiceDataService()  # 移除参数


@data_bp.route('/api/data', methods=['GET'])
def get_data():
    """获取所有音库数据"""
    try:
        libraries = data_service.get_all_voice_libraries()
        return jsonify([library.to_dict() for library in libraries])
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@data_bp.route('/api/data/<library_id>', methods=['GET'])
def get_data_by_id(library_id):
    """根据ID获取音库数据"""
    try:
        library = data_service.get_voice_library_by_id(library_id)
        if library:
            return jsonify(library.to_dict())
        else:
            return jsonify({'error': '音库未找到'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@data_bp.route('/api/save-data', methods=['POST'])
def save_data():
    """保存音库数据（新增或更新）"""
    try:
        library_data = request.get_json()
        print("=== 接收到的数据 ===")
        print(library_data)
        if not library_data:
            return jsonify({'error': '无效的请求数据'}), 400

        # 后端验证必填字段
        required_fields = ['speakerId', 'productName', 'totalDuration', 'totalSentences']
        missing_fields = []

        for field in required_fields:
            if not library_data.get(field):
                missing_fields.append(field)

        if missing_fields:
            return jsonify({'error': f'缺少必填字段: {", ".join(missing_fields)}'}), 400

        saved_library = data_service.save_voice_library(library_data)
        print("=== 保存成功 ===")
        return jsonify(saved_library.to_dict())
    except Exception as e:
        # print("=== 保存数据时发生错误 ===")
        # print(f"错误类型: {type(e).__name__}")
        # print(f"错误信息: {str(e)}")
        # import traceback
        # print(f"详细堆栈: {traceback.format_exc()}")
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@data_bp.route('/api/data/<library_id>', methods=['DELETE'])
def delete_data(library_id):
    """删除音库数据"""
    try:
        success = data_service.delete_voice_library(library_id)
        if success:
            return jsonify({'message': '删除成功'})
        else:
            return jsonify({'error': '音库未找到'}), 404
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500
