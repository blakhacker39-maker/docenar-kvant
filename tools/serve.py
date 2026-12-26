"""Локальный сервер для пособия. Поддерживает перемотку ролика до полной загрузки."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import sys


class Handler(SimpleHTTPRequestHandler):
    def send_head(self):
        self.remaining = None
        path = Path(self.translate_path(self.path))
        if path.suffix.lower() != '.mp4' or not path.is_file():
            return super().send_head()
        length = path.stat().st_size
        part = re.fullmatch(r'bytes=(\d*)-(\d*)', self.headers.get('Range', ''))
        a, b = 0, length - 1
        if part and any(part.groups()):
            start, stop = part.groups()
            if not start:
                a = max(0, length - int(stop))
            else:
                a = int(start)
                if stop:
                    b = min(b, int(stop))
            if a > b:
                self.send_response(416)
                self.send_header('Content-Range', 'bytes */%d' % length)
                self.send_header('Content-Length', '0')
                self.end_headers()
                return
            self.send_response(206)
            self.send_header('Content-Range', 'bytes %d-%d/%d' % (a, b, length))
        else:
            self.send_response(200)
        self.send_header('Content-Type', 'video/mp4')
        self.send_header('Accept-Ranges', 'bytes')
        self.remaining = b - a + 1
        self.send_header('Content-Length', str(self.remaining))
        self.end_headers()
        stream = path.open('rb')
        stream.seek(a)
        return stream

    def copyfile(self, source, outputfile):
        try:
            if self.remaining is None:
                return super().copyfile(source, outputfile)
            while self.remaining:
                data = source.read(min(65536, self.remaining))
                if not data:
                    break
                outputfile.write(data)
                self.remaining -= len(data)
        except (BrokenPipeError, ConnectionResetError):
            pass


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8851
    ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()
