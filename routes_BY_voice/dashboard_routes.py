from flask import Blueprint, jsonify, request
from services_BY_voice.data_service import RadarDataService, VoiceDataService,DynamicRadarDataService
from models.voice_models import db, RadarChart

# 创建蓝图
dashboard_bp = Blueprint('dashboard', __name__)
radar_service = RadarDataService()
voice_service = VoiceDataService()


@dashboard_bp.route('/api/radar-data', methods=['GET'])
def get_radar_data():
    """获取雷达图数据"""
    try:
        chart_id = request.args.get('chart_id', 1, type=int)
        radar_chart = radar_service.get_radar_data(chart_id)
        return jsonify(radar_chart.to_dict())
    except Exception as e:
        # print("=== 获取雷达图数据时发生错误 ===")
        # print(f"错误类型: {type(e).__name__}")
        # print(f"错误信息: {str(e)}")
        # import traceback
        # print(f"详细堆栈: {traceback.format_exc()}")
        return jsonify({'error': str(e)}), 500


@dashboard_bp.route('/api/radar-data', methods=['POST'])
def save_radar_data():
    """保存雷达图数据"""
    try:
        radar_data = request.get_json()
        if not radar_data:
            return jsonify({'error': '无效的请求数据'}), 400

        saved_chart = radar_service.save_radar_data(radar_data)
        return jsonify(saved_chart.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


# todo：雷达图数据库相关更新

@dashboard_bp.route('/api/radar-data/<int:chart_id>', methods=['GET'])
def get_radar_data_by_id(chart_id):
    """根据ID获取特定雷达图数据"""
    try:
        radar_chart = RadarChart.query.get(chart_id)
        if not radar_chart:
            return jsonify({'error': '雷达图未找到'}), 404
        return jsonify(radar_chart.to_dict())
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@dashboard_bp.route('/api/radar-charts', methods=['GET'])
def get_all_radar_charts():
    """获取所有雷达图列表"""
    try:
        charts = RadarChart.query.all()
        return jsonify([{
            'id': chart.id,
            'name': chart.name,
            'dataset_count': len(chart.datasets)
        } for chart in charts])
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@dashboard_bp.route('/api/radar-data/<int:chart_id>', methods=['DELETE'])
def delete_radar_chart(chart_id):
    """删除雷达图"""
    try:
        radar_chart = RadarChart.query.get(chart_id)
        if not radar_chart:
            return jsonify({'error': '雷达图未找到'}), 404

        db.session.delete(radar_chart)
        db.session.commit()
        return jsonify({'message': '雷达图删除成功'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@dashboard_bp.route('/api/dynamic-radar-data', methods=['GET'])
def get_dynamic_radar_data():
    """获取基于实际数据计算的动态雷达图"""
    try:
        dynamic_service = DynamicRadarDataService()
        radar_data = dynamic_service.calculate_radar_data()
        return jsonify(radar_data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# =======================================================================================================================


@dashboard_bp.route('/api/dashboard-stats', methods=['GET'])
def get_dashboard_stats():
    """获取看板统计信息"""
    try:
        libraries = voice_service.get_all_voice_libraries()

        # 计算基础统计
        total_count = len(libraries)
        total_duration = sum(lib.totalDuration for lib in libraries)
        total_cost = sum(lib.costPerHour * lib.totalDuration for lib in libraries)

        # 计算各种分布
        language_dist = {}
        gender_dist = {}
        age_dist = {}
        style_dist = {}
        field1_dist = {}
        field2_dist = {}
        copyright_dist = {}
        year_dist = {}
        authorization_dist = {}
        signed_dist = {}
        abilities_dist = {}

        for lib in libraries:
            # 语种分布
            language_dist[lib.language] = language_dist.get(lib.language, 0) + 1

            # 性别分布
            gender_dist[lib.gender] = gender_dist.get(lib.gender, 0) + 1

            # 年龄分布
            age_dist[lib.age] = age_dist.get(lib.age, 0) + 1

            # 音色风格分布
            style_dist[lib.style] = style_dist.get(lib.style, 0) + 1

            # 应用领域分布
            field1_dist[lib.field1] = field1_dist.get(lib.field1, 0) + 1
            field2_dist[lib.field2] = field2_dist.get(lib.field2, 0) + 1

            # 版权信息分布
            copyright_dist[lib.copyright] = copyright_dist.get(lib.copyright, 0) + 1
            year_dist[lib.year] = year_dist.get(lib.year, 0) + 1
            authorization_dist[lib.authorization] = authorization_dist.get(lib.authorization, 0) + 1
            signed_dist[lib.signed] = signed_dist.get(lib.signed, 0) + 1

            # 能力分布
            for ability in (lib.abilities or []):
                abilities_dist[ability] = abilities_dist.get(ability, 0) + 1

        stats = {
            'kpi': {
                'totalCount': total_count,
                'totalDuration': total_duration,
                'totalCost': total_cost
            },
            'distributions': {
                'language': language_dist,
                'gender': gender_dist,
                'age': age_dist,
                'style': style_dist,
                'field1': field1_dist,
                'field2': field2_dist,
                'copyright': copyright_dist,
                'year': year_dist,
                'authorization': authorization_dist,
                'signed': signed_dist,
                'abilities': abilities_dist
            }
        }

        return jsonify(stats)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
