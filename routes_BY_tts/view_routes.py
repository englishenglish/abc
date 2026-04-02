from flask import render_template


def register_view_routes(app):
    @app.route('/tts-index')
    def tts_index():
        """主页面"""
        return render_template('tts_standalone.html')

    @app.route('/tts-dashboard')
    def dashboard():
        """看板页面"""
        return render_template('tts_standalone.html')

    @app.route('/tts-admin')
    def admin():
        """管理页面"""
        return render_template('tts_standalone.html')