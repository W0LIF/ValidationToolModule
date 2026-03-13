from http.server import BaseHTTPRequestHandler
import json
import os

# Placeholder for NLP processing
# Install required packages: pip install spacy nltk
# import spacy
# import nltk

IT_KEYWORDS = [
    "algorithm", "api", "application", "array", "authentication", "backend", "binary",
    "boolean", "byte", "cache", "class", "client", "cloud", "code", "compiler",
    "component", "computer", "connection", "constant", "container", "cookie",
    "database", "data", "debug", "deployment", "design", "development", "device",
    "directory", "domain", "driver", "encryption", "engine", "error", "exception",
    "file", "framework", "frontend", "function", "gateway", "hardware", "hash",
    "header", "host", "html", "http", "https", "image", "index", "input", "interface",
    "internet", "java", "javascript", "json", "kernel", "key", "language", "library",
    "link", "linux", "logic", "loop", "machine", "memory", "method", "microservice",
    "model", "module", "network", "node", "object", "operating", "output", "package",
    "parameter", "parsing", "password", "pattern", "performance", "platform", "port",
    "process", "processor", "program", "programming", "protocol", "query", "queue",
    "ram", "record", "reference", "registry", "repository", "request", "response",
    "router", "runtime", "script", "search", "security", "server", "service", "session",
    "software", "source", "sql", "stack", "storage", "string", "structure", "system",
    "table", "task", "tcp", "template", "terminal", "test", "thread", "token", "tool",
    "transaction", "type", "url", "user", "variable", "virtual", "web", "windows",
    "xml", "алгоритм", "api", "приложение", "массив", "аутентификация", "бэкенд", "бинарный"
]

def extract_terms(text):
    # Placeholder implementation
    # Use NLP libraries here
    words = text.lower().split()
    terms = []
    for i in range(len(words)):
        for j in range(i+1, min(i+4, len(words)+1)):
            term = ' '.join(words[i:j])
            if any(keyword in term for keyword in IT_KEYWORDS):
                terms.append({
                    'term': term,
                    'frequency': words.count(term),
                    'contexts': [text],  # Simplified
                    'relevance': 0.8 if any(k in term for k in IT_KEYWORDS) else 0.5
                })
    return terms[:100]  # Top 100

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        self.send_response(200)
        self.send_header('Content-type', 'application/json')
        self.end_headers()

        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        data = json.loads(post_data.decode('utf-8'))

        text = data.get('text', '')
        terms = extract_terms(text)

        response = json.dumps({'terms': terms})
        self.wfile.write(response.encode('utf-8'))

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()