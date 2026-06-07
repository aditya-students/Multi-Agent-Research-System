"""
Flask server for Multi-Agent AI Research Dashboard.
Serves the frontend and exposes the pipeline API.
"""

import json
from flask import Flask, render_template, request, Response
from pipeline import stream_research_pipeline

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/research', methods=['POST'])
def run_research():
    data = request.json
    topic = data.get('topic')
    if not topic:
        return {"error": "Topic is required"}, 400

    def generate():
        for event in stream_research_pipeline(topic):
            yield f"data: {json.dumps(event)}\n\n"

    return Response(generate(), mimetype='text/event-stream')

if __name__ == '__main__':
    app.run(debug=True, port=5000, threaded=True)
