from flask import Flask, request, jsonify
from flask_cors import CORS
from model_service import ModelService

app = Flask(__name__)
CORS(app)

model_service = ModelService()

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json
    result = model_service.predict(data)
    return jsonify(result)

@app.route('/explain/local', methods=['POST'])
def explain_local():
    data = request.json
    explanation = model_service.get_local_explanation(data)
    return jsonify(explanation)

@app.route('/explain/global', methods=['GET'])
def explain_global():
    return jsonify(model_service.get_global_explanation())

@app.route('/fairness/metrics', methods=['GET'])
def fairness_metrics():
    return jsonify(model_service.get_fairness_metrics())

@app.route('/fairness/mitigate', methods=['POST'])
def mitigate():
    enabled = request.json.get('enabled', False)
    model_service.set_mitigation(enabled)
    return jsonify({"mitigation_active": model_service.use_mitigation})

if __name__ == '__main__':
    # Run on a different port than the Node.js server
    app.run(debug=True, port=5001)
