#!/usr/bin/env python3
"""Minimal Threads API client: Python 3.8+, standard library only.

Token: THREADS_ACCESS_TOKEN env var, or a .env file in the current folder.
  python3 threads_client.py get me fields=id,username
  python3 threads_client.py get me/threads fields=id,text,permalink,timestamp limit=5
  python3 threads_client.py report limit=25     # insights of recent posts next to their medians
  python3 threads_client.py check spec.json     # local validation only, no API call
  python3 threads_client.py publish spec.json   # validate, create, wait, publish, print permalink
  python3 threads_client.py post <media-id>/repost
  python3 threads_client.py post <reply-id>/manage_reply hide=true
  python3 threads_client.py delete <media-id>
  python3 threads_client.py refresh             # renew the long-lived token inside .env
  python3 threads_client.py exchange            # short-lived to long-lived, needs THREADS_APP_SECRET
spec.json holds container params; for a carousel put the item params in "children"
(a list of dicts) and the client creates the item containers first. A list of specs is a
chain: each part is published as a reply to the one before it.
publish keeps container IDs in spec.json.containers.json. If it stops midway, run the same
command again: it resumes the recorded container, and the API returns the existing post
when that container is already published. Delete that file to post the same content again.
"""
import datetime
import hashlib
import http.client
import json
import os
import re
import shutil
import statistics
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = os.environ.get("THREADS_API_BASE", "https://graph.threads.net/v1.0")
TEXT_ONLY = ("link_attachment", "poll_attachment", "gif_attachment",
             "text_attachment", "is_ghost_post", "auto_publish_text")
GHOST_BLOCKED = ("poll_attachment", "gif_attachment", "link_attachment", "text_attachment",
                 "quote_post_id", "reply_to_id", "enable_reply_approvals")
GHOST_DOUBTFUL = ("topic_tag", "location_id", "allowlisted_country_codes",
                  "crossreshare_to_ig", "crossreshare_to_ig_dark_mode", "is_made_with_ai")
EMOJI_RANGES = ((0xA9, 0xA9), (0xAE, 0xAE), (0x200D, 0x200D), (0x203C, 0x203C), (0x2049, 0x2049),
                (0x20E3, 0x20E3), (0x2122, 0x2122), (0x2139, 0x2139), (0x2190, 0x21FF),
                (0x2300, 0x23FF), (0x24C2, 0x24C2), (0x25AA, 0x25FE), (0x2600, 0x27BF),
                (0x2934, 0x2935), (0x2B00, 0x2BFF), (0x3030, 0x3030), (0x303D, 0x303D),
                (0x3297, 0x3297), (0x3299, 0x3299), (0xFE0F, 0xFE0F), (0x1F000, 0x1FAFF),
                (0xE0020, 0xE007F))
VS16 = chr(0xFE0F)  # emoji presentation selector
URL = re.compile("(?:https?://|www[.])[-A-Za-z0-9._~:/?#@!$&'()*+,;=%]+", re.I)
QUOTES = "'" + '"'
TOKEN = re.compile(r'(access_token(?:=|"\s*:\s*"))[^&"\s]+')
METRICS = ("views", "likes", "replies", "reposts", "quotes", "shares")
THREADS_POST = re.compile(r"(?:https?://)?(?:www[.])?threads[.](?:com|net)/(?:@[^/?#]+/post/|t/|share/)", re.I)


class ThreadsError(Exception):
    def __init__(self, status, body):
        err = body.get("error", body) if isinstance(body, dict) else {}
        err = err if isinstance(err, dict) else {"message": str(err)}
        self.status, self.code, self.subcode = status, err.get("code"), err.get("error_subcode")
        self.type = err.get("type") or err.get("error_type")
        self.message = err.get("message") or err.get("error_message") or str(body)
        self.fbtrace_id = err.get("fbtrace_id")
        sub = f" subcode={self.subcode}" if self.subcode else ""
        detail = f" ({err['error_user_msg']})" if err.get("error_user_msg") else ""
        super().__init__(f"HTTP {status} code={self.code}{sub} {self.type}: "
                         f"{self.message}{detail} (fbtrace_id={self.fbtrace_id})" if status else self.message)


def setting(name):
    val = os.environ.get(name)
    if not val and os.path.exists(".env"):
        with open(".env", encoding="utf-8") as f:
            for line in f:
                key, _, raw = line.strip().partition("=")
                if (key.split() or [""])[-1] == name:
                    val = raw.strip().strip(QUOTES)
    if not val:
        raise SystemExit(f"{name} not found (env var or .env)")
    return val


def encode(v):
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, dict) or (isinstance(v, list) and v and isinstance(v[0], dict)):
        return json.dumps(v, ensure_ascii=False)  # poll, text_entities, text/gif attachment
    if isinstance(v, (list, tuple)):
        return ",".join(map(str, v))              # children, allowlisted_country_codes
    return str(v)


def call(method, path, params=None, base=BASE):
    """GETs are retried twice after a lost connection or a 5xx; writes never are."""
    for wait in (1, 4, None) if method == "GET" else (None,):
        try:
            return request(method, path, params, base)
        except ThreadsError as e:
            if wait is None or 0 < e.status < 500 or e.code == 100:
                raise
            time.sleep(wait)


def request(method, path, params, base):
    q = {k: encode(v) for k, v in (params or {}).items() if v is not None}
    q["access_token"] = setting("THREADS_ACCESS_TOKEN")
    data = urllib.parse.urlencode(q)
    url = f"{base}/{path.lstrip('/')}"
    req = (urllib.request.Request(f"{url}?{data}", method=method)
           if method in ("GET", "DELETE") else
           urllib.request.Request(url, data=data.encode(), method=method))
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", "replace")
        try:
            body = json.loads(raw)
        except ValueError:
            body = {"message": raw[:300]}
        raise ThreadsError(e.code, body) from None
    except (OSError, http.client.HTTPException, ValueError) as e:
        hint = "" if method == "GET" else "; the request may have gone through"
        raise ThreadsError(0, {"message": f"no usable answer from the API ({e}){hint}"}) from None


def is_emoji(c):
    return any(lo <= ord(c) <= hi for lo, hi in EMOJI_RANGES)


def text_len(s):
    """Docs: 500-char limit, emojis count as their UTF-8 bytes. Conservative estimate:
    emoji-range characters, and anything followed by U+FE0F, count in full."""
    return sum(len(c.encode("utf-8")) if is_emoji(c) or s[i + 1:i + 2] == VS16 else 1
               for i, c in enumerate(s))


def text_urls(text):
    return [u.rstrip(".,!?;:)}" + QUOTES) for u in URL.findall(text or "")]


def links(spec):
    found = set(text_urls(spec.get("text")))
    for extra in (spec.get("link_attachment"),
                  (spec.get("text_attachment") or {}).get("link_attachment_url")):
        if extra:
            found.add(extra)
    return found


def check(spec, child=False):
    """Return (errors, warnings) for a container spec. Errors block publishing."""
    p, w, mt, text = [], [], spec.get("media_type"), spec.get("text") or ""
    allowed = ("IMAGE", "VIDEO") if child else ("TEXT", "IMAGE", "VIDEO", "CAROUSEL")
    if mt not in allowed:
        p.append(f"media_type must be one of {', '.join(allowed)}")
    if mt == "TEXT" and not text:
        p.append("TEXT posts need text")
    if child and spec.get("is_made_with_ai"):
        p.append("is_made_with_ai goes on the carousel parent, not on items")
    if text_len(text) > 500:
        p.append(f"text counts ~{text_len(text)} (limit 500; emojis count as UTF-8 bytes)")
    if len(links(spec)) > 5:
        p.append("more than 5 unique links (THREADS_API__LINK_LIMIT_EXCEEDED)")
    if mt != "TEXT":
        p += [f"{k} only works on TEXT posts" for k in TEXT_ONLY if spec.get(k)]
    else:
        p += [f"{k} is not for TEXT posts" for k in ("alt_text", "is_spoiler_media") if spec.get(k)]
    for kind, key in (("IMAGE", "image_url"), ("VIDEO", "video_url")):
        if mt == kind and not spec.get(key):
            p.append(f"{kind} needs {key}")
    if len(spec.get("alt_text") or "") > 1000:
        p.append("alt_text is limited to 1,000 chars")
    tag = spec.get("topic_tag")
    if tag is not None and (not 1 <= len(tag) <= 50 or "." in tag or "&" in tag):
        p.append("topic_tag must be 1-50 chars without '.' or '&'")
    if len(spec.get("text_entities") or []) > 10:
        p.append("at most 10 text spoiler entities")
    poll = spec.get("poll_attachment")
    if poll:
        if not (poll.get("option_a") and poll.get("option_b")):
            p.append("poll needs option_a and option_b")
        opts = {k: str(poll[k]) for k in ("option_a", "option_b", "option_c", "option_d") if k in poll}
        p += [f"poll {k} must be 1-25 chars" for k, v in opts.items() if not 1 <= len(v) <= 25]
        w += [f"poll {k} is {len(v.encode('utf-8'))} UTF-8 bytes: the docs allow 25 characters, "
              "but Meta's sample app allows 25 bytes" for k, v in opts.items()
              if len(v) <= 25 < len(v.encode("utf-8"))]
        if poll.get("option_d") and not poll.get("option_c"):
            w.append("poll option_d without option_c: Meta's sample app refuses this")
        if spec.get("link_attachment"):
            w.append("poll with link_attachment: Meta's sample app refuses this combination")
        if spec.get("text_attachment"):
            p.append("a poll can't be combined with text_attachment")
    att = spec.get("text_attachment")
    if att:
        if len(att.get("plaintext") or "") > 10000:
            p.append("text_attachment.plaintext is limited to 10,000 chars")
        if att.get("link_attachment_url") and spec.get("link_attachment"):
            p.append("no text_attachment.link_attachment_url when the post has link_attachment")
    if spec.get("crossreshare_to_ig_dark_mode") and not spec.get("crossreshare_to_ig"):
        p.append("crossreshare_to_ig_dark_mode only picks the Story's theme; "
                 "set crossreshare_to_ig=true to share to Instagram Stories")
    if mt == "TEXT":
        att = spec.get("link_attachment")
        where, card = ("link_attachment", att) if att else ("the first link", (text_urls(text) or [""])[0])
        if THREADS_POST.match(card):
            w.append(f"{where} {card} is ignored: quote_post_id is quoted instead"
                     if spec.get("quote_post_id") else
                     f"{where} {card} is a Threads post: it is quoted instead of shown "
                     "as a link card, and the request fails if the post is missing or can't be quoted")
    if spec.get("is_ghost_post"):
        bad = [k for k in GHOST_BLOCKED if spec.get(k)]
        if bad:
            p.append("ghost posts only support text spoilers, not " + ", ".join(bad))
        doubtful = [k for k in GHOST_DOUBTFUL if spec.get(k)]
        if doubtful:
            w.append("docs say ghost posts support only text spoilers; the API may reject or ignore "
                     + ", ".join(doubtful))
    if mt == "CAROUSEL":
        kids = spec.get("children") or []
        if not 2 <= len(kids) <= 20:
            p.append("a carousel needs 2-20 children")
        for i, kid in enumerate(kids):
            kid_errors, kid_warnings = check(kid, child=True)
            p += [f"child {i}: {msg}" for msg in kid_errors]
            w += [f"child {i}: {msg}" for msg in kid_warnings]
    return p, w


def wait_ready(container_id, timeout=300):
    """Poll until FINISHED or PUBLISHED. Docs: wait ~30 s before publishing, poll ~once a minute
    for up to 5 min. Starts with short intervals (text/images are usually quick), up to 60 s."""
    start, delay = time.time(), 3
    while True:
        st = call("GET", container_id, {"fields": "status,error_message"})
        status = st.get("status")
        if status in ("FINISHED", "PUBLISHED"):
            return
        if status in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"container {container_id} is {status} "
                               f"{st.get('error_message') or ''}".strip())
        if time.time() - start > timeout:
            raise TimeoutError(f"container {container_id} still {status} after {timeout}s")
        time.sleep(delay)
        delay = min(delay * 2, 60)


def log(msg):
    print(msg, file=sys.stderr, flush=True)


def recorded(record, key, container_id=None):
    known = {}
    if os.path.exists(record):
        with open(record, encoding="utf-8") as f:
            known = json.load(f)
    if container_id:
        known[key] = container_id
        with open(record, "w", encoding="utf-8") as f:
            json.dump(known, f, indent=2)
    return known.get(key)


def check_all(spec):
    """check() for one spec, or for a chain, whose later parts are replies."""
    if not isinstance(spec, list):
        return check(spec)
    p, w = [] if spec else ["the chain has no parts"], []
    for i, part in enumerate(spec, 1):
        errors, warnings = check(dict(part, reply_to_id="previous") if i > 1 else part)
        if i > 1 and part.get("reply_to_id"):
            errors.append("reply_to_id is set by the chain; remove it")
        p += [f"part {i}: {msg}" for msg in errors]
        w += [f"part {i}: {msg}" for msg in warnings]
    return p, w


def publish(spec, record, user="me"):
    errors, warnings = check_all(spec)
    for msg in warnings:
        log(f"warning: {msg}")
    if errors:
        raise ValueError("; ".join(errors))
    me = call("GET", user, {"fields": "id,username"})
    if not isinstance(spec, list):
        return publish_one(spec, record, me, user)
    done = []
    for i, part in enumerate(spec, 1):
        log(f"part {i} of {len(spec)}")
        try:
            done.append(publish_one(dict(part, reply_to_id=done[-1]["id"]) if done else part, record, me, user))
        except (ThreadsError, RuntimeError, TimeoutError) as e:
            raise RuntimeError(f"part {i} of {len(spec)} failed, published so far: "
                               f"{', '.join(d['id'] for d in done) or 'none'}. {e}. The same command "
                               "resumes here as long as the published parts stay unchanged") from None
    return done


def publish_one(spec, record, me, user):
    spec = dict(spec)
    if spec.pop("auto_publish_text", None):
        log("auto_publish_text left out: publish does both steps, so that a failure can be resumed")
    key = hashlib.sha256(json.dumps([me["id"], spec], sort_keys=True).encode()).hexdigest()
    old = recorded(record, key)
    if old:
        try:
            status = call("GET", old, {"fields": "status"}).get("status")
        except ThreadsError as e:
            raise RuntimeError(f"container {old} was created earlier for this spec and can't be read ({e}). "
                               f"Check the profile, then delete {record} to post it again") from None
        if status not in ("ERROR", "EXPIRED"):
            log(f"container {old} ({status}) was created earlier for this spec on @{me['username']}; "
                f"resuming it. To post the same content again, delete {record}")
            return finish(old, {}, user)
    if spec["media_type"] == "CAROUSEL":
        ids = []
        for kid in spec["children"]:
            ids.append(call("POST", f"{user}/threads", dict(kid, is_carousel_item=True))["id"])
            log(f"created item container {ids[-1]}")
        for cid in ids:
            wait_ready(cid)
        spec["children"] = ids
    container = call("POST", f"{user}/threads", spec)
    log(f"created container {container['id']}")
    recorded(record, key, container["id"])
    return finish(container["id"], {k: v for k, v in container.items() if k != "id"}, user)


def finish(container_id, result, user):
    wait_ready(container_id)
    try:
        media = call("POST", f"{user}/threads_publish", {"creation_id": container_id})
        problem = None if media.get("id") else "threads_publish returned no media ID"
    except ThreadsError as e:
        if 0 < e.status < 500:
            raise
        problem = e
    if problem:
        raise RuntimeError(f"{problem}. The post may already be live: wait a minute, then run the same command "
                           f"again, which resumes container {container_id} instead of posting twice")
    log(f"published media {media['id']}")
    result.update(media)
    try:
        result.update(call("GET", media["id"], {"fields": "permalink"}))
    except ThreadsError as err:
        result["permalink_error"] = str(err)
    return result


def report(params):
    """Lifetime insights of the newest posts, reposts left out, next to the medians of the
    ones at least 24 h old whose insights came back. A value the API didn't return is null, never 0."""
    want, posts, after = int(params.pop("limit", 25)), [], None
    while len(posts) < want:
        page = call("GET", "me/threads", dict(params, after=after, limit=min(want, 100),
                                              fields="id,text,permalink,timestamp,media_type"))
        posts += [x for x in page.get("data", []) if x.get("media_type") != "REPOST_FACADE"]
        after = page.get("paging", {}).get("cursors", {}).get("after")
        if not after or not page.get("data"):
            break
    now, rows = datetime.datetime.now(datetime.timezone.utc), []
    for x in posts[:want]:
        born = datetime.datetime.strptime(x["timestamp"], "%Y-%m-%dT%H:%M:%S%z")
        row = {"id": x["id"], "text": (x.get("text") or "")[:60], "permalink": x.get("permalink"),
               "age_hours": round((now - born).total_seconds() / 3600), **dict.fromkeys(METRICS)}
        try:
            for m in call("GET", f"{x['id']}/insights", {"metric": ",".join(METRICS)}).get("data", []):
                row[m["name"]] = (m.get("values") or [{}])[0].get("value")
        except ThreadsError as e:
            row["error"] = str(e)
        rows.append(row)
    old = [r for r in rows if r["age_hours"] >= 24 and "error" not in r]
    seen = {m: [r[m] for r in old if r[m] is not None] for m in METRICS}
    return {"posts": rows, "posts_compared": len(old),
            "median_of_those": {m: statistics.median(v) if v else None for m, v in seen.items()}}


def renew(cmd):
    """Swap the token in .env for a new long-lived one without printing it."""
    if os.environ.get("THREADS_ACCESS_TOKEN"):
        raise SystemExit("THREADS_ACCESS_TOKEN is set in the environment; this command only updates .env")
    old = setting("THREADS_ACCESS_TOKEN")
    path, params = {"refresh": lambda: ("refresh_access_token", {"grant_type": "th_refresh_token"}),
                    "exchange": lambda: ("access_token", {"grant_type": "th_exchange_token",
                                                          "client_secret": setting("THREADS_APP_SECRET")})}[cmd]()
    new = call("GET", path, params, base=re.sub(r"/v[0-9.]+/?$", "", BASE))
    with open(".env", encoding="utf-8", newline="") as f:
        text = f.read()
    shutil.copy(".env", ".env.new")
    with open(".env.new", "w", encoding="utf-8", newline="") as f:
        f.write(text.replace(old, new["access_token"]))
    os.replace(".env.new", ".env")
    expires = datetime.datetime.now() + datetime.timedelta(seconds=new["expires_in"])
    return {"updated": ".env", "expires": expires.strftime("%Y-%m-%d")}


def main(argv):
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8")
    cmd, args = (argv or [""])[0], argv[1:]
    if cmd in ("refresh", "exchange") and not args:
        out = renew(cmd)
    elif cmd == "report":
        out = report(dict(a.split("=", 1) for a in args))
    elif cmd in ("check", "publish") and args:
        with open(args[0], encoding="utf-8") as f:
            spec = json.load(f)
        if cmd == "check":
            errors, warnings = check_all(spec)
            parts = spec if isinstance(spec, list) else [spec]
            sizes = [{"text_length": text_len(x.get("text") or ""), "links": sorted(links(x))} for x in parts]
            out = {"errors": errors, "warnings": warnings,
                   **({"parts": sizes} if isinstance(spec, list) else sizes[0])}
        else:
            out = publish(spec, args[0] + ".containers.json")
    elif cmd in ("get", "post", "delete") and args:
        out = call(cmd.upper(), args[0], dict(a.split("=", 1) for a in args[1:]))
    else:
        raise SystemExit(__doc__)
    print(TOKEN.sub(r"\1REDACTED", json.dumps(out, ensure_ascii=False, indent=2)))


if __name__ == "__main__":
    try:
        main(sys.argv[1:])
    except (ThreadsError, RuntimeError, ValueError, OSError) as e:
        raise SystemExit(TOKEN.sub(r"\1REDACTED", f"ERROR: {e}"))
