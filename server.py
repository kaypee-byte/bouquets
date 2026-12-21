"""Small single-instance catalog server. Deploy behind HTTPS; see README."""
import os
import json
import base64
import hmac
import uuid
import threading
import sqlite3
import re
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

# Configuration and storage
ROOT = Path(__file__).resolve().parent
DATA = Path(os.environ.get('DATA_DIR', ROOT / 'store')).resolve()
DATA.mkdir(parents=True, exist_ok=True)
UPLOAD = DATA / 'uploads'
UPLOAD.mkdir(exist_ok=True)
PASSWORD = os.environ.get('OWNER_PASSWORD', '')
USER = os.environ.get('OWNER_USER', 'owner')
if len(PASSWORD) < 16:
    raise SystemExit('Set OWNER_PASSWORD to a unique password of at least 16 characters.')
DB = DATA / 'catalog.sqlite3'
lock = threading.Lock()

# Database initialization
with sqlite3.connect(DB) as c:
    c.execute('CREATE TABLE IF NOT EXISTS products(id TEXT PRIMARY KEY, data TEXT NOT NULL)')
    c.execute('CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY)')
    if not c.execute("SELECT 1 FROM meta WHERE key='seeded'").fetchone():
        c.executemany(
            'INSERT INTO products VALUES (?,?)',
            [(p['id'], json.dumps(p)) for p in json.loads((ROOT / 'catalog.json').read_text())],
        )
        c.execute("INSERT INTO meta VALUES ('seeded')")


# Catalog queries
def products():
    with sqlite3.connect(DB) as c:
        return [json.loads(r[0]) for r in c.execute('SELECT data FROM products ORDER BY rowid')]


# HTTP routes and authentication
class Handler(SimpleHTTPRequestHandler):

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(ROOT), **kw)

    def end_headers(self):
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('Referrer-Policy', 'strict-origin-when-cross-origin')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def auth(self):
        try:
            expected = 'Basic ' + base64.b64encode(f'{USER}:{PASSWORD}'.encode()).decode()
            ok = hmac.compare_digest(self.headers.get('Authorization', '').encode(), expected.encode())
        except Exception:
            ok = False
        if not ok:
            self.send_response(401)
            self.send_header('WWW-Authenticate', 'Basic realm="Store owner"')
            self.end_headers()
        return ok

    def reply(self, obj, code=200):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == '/api/products':
            return self.reply([p for p in products() if p['published']])
        if path == '/api/admin/products':
            if self.auth():
                return self.reply(products())
            return
        if path in ['/admin', '/admin.html']:
            if not self.auth():
                return
            self.path = '/admin.html'
            return super().do_GET()
        if re.fullmatch('/uploads/[0-9a-f]{32}\\.(jpg|png|webp)', path):
            f = UPLOAD / path.split('/')[-1]
            if not f.is_file():
                return self.send_error(404)
            b = f.read_bytes()
            self.send_response(200)
            self.send_header(
                'Content-Type',
                {'jpg': 'image/jpeg', 'png': 'image/png', 'webp': 'image/webp'}[f.suffix[1:]],
            )
            self.send_header('Content-Length', str(len(b)))
            self.end_headers()
            self.wfile.write(b)
            return
        if path == '/':
            self.path = '/index.html'
        elif not (re.fullmatch(
            '/(index|about|contact|bouquets|hampers|perfumes)\\.html',
            path,
        ) or path in [
            '/script.js',
            '/catalog.js',
            '/styles.css',
            '/catalog.json',
            '/admin.js',
        ] or re.fullmatch(
            '/assets/(favicon\\.svg|images/[a-zA-Z0-9_-]+\\.webp)',
            path,
        )):
            return self.send_error(404)
        return super().do_GET()

    def do_HEAD(self):
        self.send_error(405)

    def do_POST(self):
        if urlsplit(self.path).path != '/api/admin/products':
            return self.send_error(404)
        if not self.auth():
            return
        if self.headers.get('X-Catalog-Write') != '1' or self.headers.get('Content-Type') != 'application/json':
            return self.reply({'error': 'Invalid request'}, 403)
        try:
            n = int(self.headers.get('Content-Length', '0'))
            if not 0 < n <= 9000000:
                raise ValueError('Request too large')
            d = json.loads(self.rfile.read(n))
            action = d['action']
            pid = str(d.get('id', ''))
            with lock, sqlite3.connect(DB) as c:
                if action == 'delete':
                    c.execute('DELETE FROM products WHERE id=?', (pid,))
                    return self.reply({'ok': True})
                if action != 'save':
                    raise ValueError('Invalid action')
                old = c.execute('SELECT data FROM products WHERE id=?', (pid,)).fetchone()
                old = json.loads(old[0]) if old else None
                name = str(d['name']).strip()
                desc = str(d['description']).strip()
                category = d['category']
                price = d.get('price')
                if not 1 <= len(name) <= 120 or len(desc) > 1500 or category not in [
                    'flowers',
                    'chocolate',
                    'hampers',
                    'perfumes',
                ]:
                    raise ValueError('Invalid product fields')
                if price is not None and (type(price) not in [float, int] or not 0 <= price <= 1000000):
                    raise ValueError('Invalid price')
                if type(d['published']) is not bool:
                    raise ValueError('Invalid visibility')
                img = old['image'] if old else ''
                if d.get('upload'):
                    raw = base64.b64decode(d['upload'], validate=True)
                    if len(raw) > 6000000:
                        raise ValueError('Image exceeds 6 MB')
                    if raw.startswith(b'\xff\xd8\xff'):
                        ext = 'jpg'
                    elif raw.startswith(b'\x89PNG\r\n\x1a\n'):
                        ext = 'png'
                    elif raw[:4] == b'RIFF' and raw[8:12] == b'WEBP':
                        ext = 'webp'
                    else:
                        raise ValueError('Only JPG, PNG and WebP images are accepted')
                    filename = uuid.uuid4().hex + '.' + ext
                    (UPLOAD / filename).write_bytes(raw)
                    img = 'uploads/' + filename
                if not img:
                    raise ValueError('Please upload a photo')
                p = dict(
                    id=pid if old else uuid.uuid4().hex,
                    name=name,
                    description=desc,
                    category=category,
                    price=price,
                    published=d['published'],
                    image=img,
                )
                c.execute(
                    'INSERT INTO products VALUES (?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data',
                    (p['id'], json.dumps(p)),
                )
            self.reply({'ok': True})
        except (ValueError, KeyError, TypeError, OverflowError) as e:
            self.reply({'error': str(e)}, 400)

# Server startup
if __name__ == '__main__':
    ThreadingHTTPServer(
        (os.environ.get('HOST', '127.0.0.1'), int(os.environ.get('PORT', '8000'))),
        Handler,
    ).serve_forever()
