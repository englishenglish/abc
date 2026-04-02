from flask import jsonify, request
from models.tts_models import db, SecondaryField, HotSource, Competitor, Partnership
import json
from datetime import datetime


def register_api_routes(app):
    @app.route('/api/tts-health', methods=['GET'])
    def tts_health_check():
        """健康检查端点"""
        return jsonify({
            'status': 'healthy',
            'message': 'TTS Industry Analysis API is running',
            'timestamp': datetime.utcnow().isoformat()
        })

    @app.route('/api/tts-data', methods=['GET'])
    def get_all_data():
        """获取所有数据"""
        try:
            fields = SecondaryField.query.all()
            return jsonify([field.to_dict() for field in fields])
        except Exception as e:
            return jsonify({'error': str(e)}), 500

    @app.route('/api/tts-data', methods=['POST'])
    def save_all_data():
        """保存所有数据（用于批量导入）"""
        try:
            data = request.get_json()
            if not isinstance(data, list):
                return jsonify({'error': 'Data must be an array'}), 400

            # 清空现有数据
            db.session.query(SecondaryField).delete()

            # 添加新数据
            for item_data in data:
                field = SecondaryField(id=item_data.get('id'))
                field.from_dict(item_data)
                db.session.add(field)

            db.session.commit()
            return jsonify({'message': 'Data saved successfully', 'count': len(data)})
        except Exception as e:
            db.session.rollback()
            return jsonify({'error': str(e)}), 500

    # add_item 函数需要修复字段命名
    @app.route('/api/tts-items', methods=['POST'])
    def add_item():
        """添加新记录"""
        try:
            data = request.get_json()
            print(f"Received data: {data}")

            # 生成ID（如果未提供）
            item_id = data.get('id') or f"item-{datetime.utcnow().timestamp()}-{hash(str(data))}"

            # 创建主记录
            field = SecondaryField(id=item_id)
            field.from_dict(data)
            db.session.add(field)
            db.session.flush()  # 确保获取到ID

            # 处理热源数据 - 修复字段命名
            if 'hotSources' in data:
                for source_data in data['hotSources']:
                    source = HotSource(
                        secondary_field_id=item_id,
                        name=source_data['name'],
                        demo_text=source_data['demoText'],  # 改为蛇形命名
                        description=source_data.get('description', '')
                    )
                    db.session.add(source)

            # 处理竞品数据 - 修复字段命名
            if 'competitors' in data:
                for comp_data in data['competitors']:
                    competitor = Competitor(
                        secondary_field_id=item_id,
                        name=comp_data['name'],
                        layout_count=comp_data['layoutCount'],  # 改为蛇形命名
                        library_name=comp_data['libraryName'],  # 改为蛇形命名
                        demo_text=comp_data['demoText']  # 改为蛇形命名
                    )
                    db.session.add(competitor)
                    db.session.flush()  # 获取competitor ID

                    # 处理合作伙伴数据 - 修复字段命名
                    if 'partnerships' in comp_data:
                        for partner_data in comp_data['partnerships']:
                            partnership = Partnership(
                                competitor_id=competitor.id,
                                company=partner_data['company'],
                                details=partner_data['details'],
                                file_description=partner_data.get('fileDescription', '')  # 改为蛇形命名
                            )
                            db.session.add(partnership)

            db.session.commit()

            return jsonify(field.to_dict()), 201

        except Exception as e:
            db.session.rollback()
            print(f"Error in add_item: {str(e)}")
            import traceback
            traceback.print_exc()
            return jsonify({'error': str(e)}), 500

    # update_item 函数也需要字段的修复
    @app.route('/api/tts-items/<item_id>', methods=['PUT'])
    def update_item(item_id):
        """更新记录"""
        try:
            data = request.get_json()
            field = SecondaryField.query.get(item_id)

            if not field:
                return jsonify({'error': 'Item not found'}), 404

            # 更新主记录
            field.from_dict(data)

            # 删除现有的关联数据
            HotSource.query.filter_by(secondary_field_id=item_id).delete()
            Competitor.query.filter_by(secondary_field_id=item_id).delete()

            # 重新添加热源数据 - 修复字段命名
            if 'hotSources' in data:
                for source_data in data['hotSources']:
                    source = HotSource(
                        secondary_field_id=item_id,
                        name=source_data['name'],
                        demo_text=source_data['demoText'],  # 改为蛇形命名
                        description=source_data.get('description', '')
                    )
                    db.session.add(source)

            # 重新添加竞品数据 - 修复字段命名
            if 'competitors' in data:
                for comp_data in data['competitors']:
                    competitor = Competitor(
                        secondary_field_id=item_id,
                        name=comp_data['name'],
                        layout_count=comp_data['layoutCount'],  # 改为蛇形命名
                        library_name=comp_data['libraryName'],  # 改为蛇形命名
                        demo_text=comp_data['demoText']  # 改为蛇形命名
                    )
                    db.session.add(competitor)
                    db.session.flush()

                    # 处理合作伙伴数据 - 修复字段命名
                    if 'partnerships' in comp_data:
                        for partner_data in comp_data['partnerships']:
                            partnership = Partnership(
                                competitor_id=competitor.id,
                                company=partner_data['company'],
                                details=partner_data['details'],
                                file_description=partner_data.get('fileDescription', '')  # 改为蛇形命名
                            )
                            db.session.add(partnership)

            db.session.commit()
            return jsonify(field.to_dict())

        except Exception as e:
            db.session.rollback()
            print(f"Error in update_item: {str(e)}")
            import traceback
            traceback.print_exc()
            return jsonify({'error': str(e)}), 500

    @app.route('/api/tts-items/<item_id>', methods=['DELETE'])
    def delete_item(item_id):
        """删除记录"""
        try:
            field = SecondaryField.query.get(item_id)

            if not field:
                return jsonify({'error': 'Item not found'}), 404

            db.session.delete(field)
            db.session.commit()

            return jsonify({'message': 'Item deleted successfully'})

        except Exception as e:
            db.session.rollback()
            return jsonify({'error': str(e)}), 500

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Endpoint not found'}), 404

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': 'Internal server error'}), 500

    # 在 routes_BY_tts/api_routes.py 中添加去重检查路由
    @app.route('/api/tts-check-duplicate', methods=['POST'])
    def check_duplicate():
        """检查重复记录"""
        try:
            data = request.get_json()
            primary_field = data.get('primaryField')
            secondary_field = data.get('secondaryField')
            exclude_id = data.get('excludeId')

            if not primary_field or not secondary_field:
                return jsonify({'error': '缺少必要字段'}), 400

            # 构建查询
            query = SecondaryField.query.filter(
                SecondaryField.primary_field == primary_field,
                SecondaryField.secondary_field == secondary_field
            )

            # 排除当前记录（在更新时使用）
            if exclude_id:
                query = query.filter(SecondaryField.id != exclude_id)

            existing_record = query.first()

            return jsonify({
                'isDuplicate': existing_record is not None,
                'message': f"已存在相同的一级领域 '{primary_field}' 和二级领域 '{secondary_field}' 的记录" if existing_record else "无重复记录"
            })

        except Exception as e:
            return jsonify({
                'isDuplicate': False,
                'message': f"检查重复时出错: {str(e)}"
            }), 500
