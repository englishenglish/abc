# check_data.py
from APP import create_app
from models.voice_models import VoiceLibrary, CompetitorLibrary
from models.tts_models import SecondaryField, Competitor
from models.market_models import IndustryResearch

app = create_app()

with app.app_context():
    print("=== 检查数据库数据 ===")

    # 检查 Voice 模块
    voice_count = VoiceLibrary.query.count()
    competitor_lib_count = CompetitorLibrary.query.count()

    print(f"VoiceLibrary 记录数: {voice_count}")
    print(f"CompetitorLibrary 记录数: {competitor_lib_count}")

    # 检查 TTS 模块
    tts_field_count = SecondaryField.query.count()
    tts_competitor_count = Competitor.query.count()

    print(f"SecondaryField 记录数: {tts_field_count}")
    print(f"TTS Competitor 记录数: {tts_competitor_count}")

    # 检查 Market 模块
    market_count = IndustryResearch.query.count()
    print(f"IndustryResearch 记录数: {market_count}")

    # 显示前几条数据
    print("\n=== 前3条 CompetitorLibrary 数据 ===")
    comps = CompetitorLibrary.query.limit(3).all()
    for comp in comps:
        print(f"ID: {comp.id}, 公司: {comp.company}, 产品: {comp.productName}")

    print("\n=== 前3条 TTS Competitor 数据 ===")
    tts_comps = Competitor.query.limit(3).all()
    for comp in tts_comps:
        print(f"ID: {comp.id}, 名称: {comp.name}, 所属二级领域ID: {comp.secondary_field_id}")