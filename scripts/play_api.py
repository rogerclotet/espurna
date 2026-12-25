import json
import os
from urllib.error import HTTPError
from urllib.request import Request, urlopen


HOST = "https://androidpublisher.googleapis.com"
API = "/androidpublisher/v3/applications"


def request(method, path, body=None, content_type="application/json"):
    if isinstance(body, dict):
        body = json.dumps(body).encode()
    headers = {
        "Authorization": f"Bearer {os.environ['PLAY_ACCESS_TOKEN']}",
        "Content-Type": content_type,
    }
    try:
        with urlopen(Request(HOST + path, body, headers, method=method), timeout=600) as response:
            data = response.read()
            return json.loads(data) if data else None
    except HTTPError as error:
        raise RuntimeError(f"Play API {method} {path}: {error.read().decode()}") from None
