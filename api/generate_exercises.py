from http.server import BaseHTTPRequestHandler
import json
import random

def generate_exercises(terms, source_text):
    exercises = []
    for term in terms[:10]:  # Limit for demo
        # Fill in the blank
        context = source_text.replace(term['term'], '___________')
        exercises.append({
            'id': f"fill-{term['term']}",
            'type': 'fill-blank',
            'question': context,
            'correctAnswer': term['term']
        })
        
        # Multiple choice
        options = [term['term']]
        other_terms = [t['term'] for t in terms if t['term'] != term['term']][:3]
        options.extend(other_terms)
        random.shuffle(options)
        exercises.append({
            'id': f"mc-{term['term']}",
            'type': 'multiple-choice',
            'question': f"Что означает термин в контексте: {context}",
            'options': options,
            'correctAnswer': term['term']
        })
    return exercises

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.end_headers()

        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        data = json.loads(post_data.decode('utf-8'))

        terms = data.get('terms', [])
        source_text = data.get('sourceText', '')
        exercises = generate_exercises(terms, source_text)

        response = json.dumps({'exercises': exercises})
        self.wfile.write(response.encode('utf-8'))

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()