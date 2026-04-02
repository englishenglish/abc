# migrate_data.py
import sqlite3
import json
from datetime import datetime


def migrate_data():
    """迁移旧数据到新数据库"""

    # 连接到新数据库
    new_conn = sqlite3.connect('../instance/unified_industry.db')
    new_cursor = new_conn.cursor()

    # 创建表（如果不存在）
    # 这里需要根据你的模型创建表结构
    # 实际上，运行应用时会自动创建表

    # 迁移voice数据
    try:
        old_voice_conn = sqlite3.connect('../instance/voice_library.db')
        old_voice_cursor = old_voice_conn.cursor()

        # 查询旧数据
        old_voice_cursor.execute("SELECT * FROM voice_libraries")
        voice_data = old_voice_cursor.fetchall()

        # 插入新数据库
        for row in voice_data:
            # 根据实际列名调整
            new_cursor.execute("""
                INSERT OR REPLACE INTO voice_libraries 
                (id, speakerId, speakerName, productName, businessName, language, 
                 region, gender, age, style, abilities, abilityDuration, 
                 abilitySentences, demoAudio, storageUrl, totalDuration, 
                 totalSentences, field1, field2, method, type, costPerHour, 
                 projectName, reuse_count, reuse_projects, copyright, year, 
                 authorization, signed, source)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 
                        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, row)

        old_voice_conn.close()
        print(f"迁移了 {len(voice_data)} 条voice数据")
    except Exception as e:
        print(f"迁移voice数据失败: {e}")

    # 迁移tts数据
    try:
        old_tts_conn = sqlite3.connect('../instance/tts_industry.db')
        old_tts_cursor = old_tts_conn.cursor()

        # 迁移secondary_fields
        old_tts_cursor.execute("SELECT * FROM secondary_fields")
        secondary_fields = old_tts_cursor.fetchall()

        for row in secondary_fields:
            new_cursor.execute("""
                INSERT OR REPLACE INTO secondary_fields 
                (id, primary_field, secondary_field, market_size, growth_rate, 
                 reserve_quantity, reserve_duration, leading_status, user_demand, 
                 user_demand_file_description, has_data_gap, acquisition_channels, 
                 dataset_links, dataset_links_file_description, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, row)

        old_tts_conn.close()
        print(f"迁移了 {len(secondary_fields)} 条tts数据")
    except Exception as e:
        print(f"迁移tts数据失败: {e}")

    # 迁移market数据
    try:
        old_market_conn = sqlite3.connect('../instance/market_industry.db')
        old_market_cursor = old_market_conn.cursor()

        old_market_cursor.execute("SELECT * FROM industry_research")
        market_data = old_market_cursor.fetchall()

        for row in market_data:
            new_cursor.execute("""
                INSERT OR REPLACE INTO industry_research 
                (id, time, company, is_domestic, subject, content, urls, 
                 industry_l1, industry_l2, is_important, focus_tags, 
                 domain_l1, domain_l2, remarks)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, row)

        old_market_conn.close()
        print(f"迁移了 {len(market_data)} 条market数据")
    except Exception as e:
        print(f"迁移market数据失败: {e}")

    new_conn.commit()
    new_conn.close()
    print("数据迁移完成！")


if __name__ == '__main__':
    migrate_data()