import os
import json
import fakeredis

_instance = None


def get_redis():
    global _instance
    if _instance is None:
        url = os.environ.get("REDIS_URL")
        if url:
            import redis
            _instance = redis.from_url(url)
        else:
            _instance = fakeredis.FakeStrictRedis()
    return _instance


def publish_progress(job_id: str, pct: int, stage: str):
    r = get_redis()
    payload = json.dumps({"pct": pct, "stage": stage})
    r.publish(f"job:{job_id}:progress", payload)
