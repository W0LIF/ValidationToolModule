from http.server import BaseHTTPRequestHandler
import json

def calculate_metrics(extracted_terms, reference_terms):
    extracted_set = set(t['term'] for t in extracted_terms)
    reference_set = set(reference_terms)
    
    tp = len(extracted_set & reference_set)
    fp = len(extracted_set - reference_set)
    fn = len(reference_set - extracted_set)
    
    precision = tp / (tp + fp) if (tp + fp) > 0 else 0
    recall = tp / (tp + fn) if (tp + fn) > 0 else 0
    f1 = 2 * precision * recall / (precision + recall) if (precision + recall) > 0 else 0
    
    return {
        'precision': precision,
        'recall': recall,
        'f1': f1,
        'truePositives': tp,
        'falsePositives': fp,
        'falseNegatives': fn
    }

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.end_headers()

        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        data = json.loads(post_data.decode('utf-8'))

        extracted_terms = data.get('extractedTerms', [])
        reference_terms = data.get('referenceTerms', [])
        metrics = calculate_metrics(extracted_terms, reference_terms)

        response = json.dumps({'metrics': metrics})
        self.wfile.write(response.encode('utf-8'))

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()