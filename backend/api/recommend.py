import json
import logging
import math
import os
import threading
import urllib.error
import urllib.parse
import urllib.request
import uuid
from http.server import BaseHTTPRequestHandler
from pathlib import Path

import joblib
import numpy as np
import psycopg2


_MODEL_PATH = Path(__file__).with_name("model.joblib")
_MODEL_LOCK = threading.Lock()
_MODEL_LOADED = False
_MODEL = None
_MODEL_FEATURE_NAMES = None
_MAX_REQUEST_BYTES = 32 * 1024
_MAX_FEATURES = 128
_CONFIDENCE_THRESHOLD = 0.80


class RequestError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


def _json_response(handler, status, payload, headers=None):
    body = json.dumps(payload, allow_nan=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Cache-Control", "no-store")
    for name, value in (headers or {}).items():
        handler.send_header(name, value)
    handler.end_headers()
    handler.wfile.write(body)


def _read_request_json(handler):
    raw_length = handler.headers.get("Content-Length")
    try:
        content_length = int(raw_length or "0")
    except ValueError as exc:
        raise RequestError(400, "Invalid Content-Length.") from exc
    if content_length <= 0 or content_length > _MAX_REQUEST_BYTES:
        raise RequestError(413, "Request body must be between 1 and 32768 bytes.")
    try:
        payload = json.loads(handler.rfile.read(content_length))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise RequestError(400, "Request body must contain valid JSON.") from exc
    if not isinstance(payload, dict):
        raise RequestError(400, "Request body must be a JSON object.")
    return payload


def _authenticated_user_id(handler):
    authorization = handler.headers.get("Authorization", "")
    scheme, separator, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not separator or not token.strip():
        raise RequestError(401, "A Supabase bearer token is required.")

    supabase_url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    anon_key = os.environ.get("SUPABASE_ANON_KEY")
    if not supabase_url or not anon_key:
        raise RequestError(500, "Supabase authentication is not configured.")

    request = urllib.request.Request(
        f"{supabase_url}/auth/v1/user",
        headers={
            "apikey": anon_key,
            "Authorization": f"Bearer {token.strip()}",
            "Accept": "application/json",
        },
        method="GET",
    )
    try:
        with urllib.request.urlopen(request, timeout=5) as response:
            user = json.loads(response.read())
    except urllib.error.HTTPError as exc:
        if exc.code in (401, 403):
            raise RequestError(401, "The Supabase bearer token is invalid.") from exc
        logging.warning("Supabase auth lookup returned HTTP %s.", exc.code)
        raise RequestError(503, "Supabase authentication is temporarily unavailable.") from exc
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
        logging.warning("Supabase auth lookup failed: %s", exc)
        raise RequestError(503, "Supabase authentication is temporarily unavailable.") from exc

    try:
        return str(uuid.UUID(user["id"]))
    except (KeyError, TypeError, ValueError) as exc:
        raise RequestError(503, "Supabase returned an invalid user identity.") from exc


def _connect_database():
    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        raise RequestError(500, "DATABASE_URL is not configured.")
    try:
        parsed_url = urllib.parse.urlsplit(database_url)
        if parsed_url.scheme not in ("postgres", "postgresql") or parsed_url.port != 6543:
            raise ValueError("DATABASE_URL must use the Supabase transaction pooler on port 6543.")
    except ValueError as exc:
        raise RequestError(500, str(exc)) from exc

    query = urllib.parse.parse_qsl(parsed_url.query, keep_blank_values=True)
    psycopg_url = urllib.parse.urlunsplit(
        parsed_url._replace(
            query=urllib.parse.urlencode(
                [(key, value) for key, value in query if key.lower() != "pgbouncer"]
            )
        )
    )
    return psycopg2.connect(
        psycopg_url,
        connect_timeout=5,
        sslmode="require",
        application_name="fanavera-recommend",
    )


def _flatten_numeric(value, prefix, output, allow_non_numeric=False):
    if isinstance(value, dict):
        for key, child in value.items():
            if not isinstance(key, str) or not key or len(key) > 80:
                raise RequestError(400, "Feature names must be non-empty strings under 80 characters.")
            nested_prefix = f"{prefix}_{key}" if prefix else key
            _flatten_numeric(child, nested_prefix, output, allow_non_numeric)
        return
    if isinstance(value, list):
        for index, child in enumerate(value):
            _flatten_numeric(child, f"{prefix}_{index}", output, allow_non_numeric)
        return
    if isinstance(value, bool):
        numeric_value = float(value)
    elif isinstance(value, (int, float)):
        try:
            numeric_value = float(value)
        except OverflowError as exc:
            raise RequestError(400, "Feature values must be finite numeric values.") from exc
        if not math.isfinite(numeric_value):
            raise RequestError(400, "Feature values must be finite numeric values.")
    else:
        if allow_non_numeric:
            return
        raise RequestError(400, "Behavioral features must be finite numeric values.")
    output[prefix] = numeric_value
    if len(output) > _MAX_FEATURES:
        raise RequestError(400, "Too many numeric features were provided.")


def _load_model():
    global _MODEL_LOADED, _MODEL, _MODEL_FEATURE_NAMES
    if _MODEL_LOADED:
        return _MODEL, _MODEL_FEATURE_NAMES

    with _MODEL_LOCK:
        if _MODEL_LOADED:
            return _MODEL, _MODEL_FEATURE_NAMES
        if not _MODEL_PATH.is_file():
            _MODEL_LOADED = True
            return None, None

        loaded = joblib.load(_MODEL_PATH)
        if isinstance(loaded, dict) and "model" in loaded:
            model = loaded["model"]
            names = loaded.get("feature_names")
        else:
            model = loaded
            names = getattr(model, "feature_names_in_", None)

        if names is not None:
            names = tuple(str(name) for name in names)
            if not names or len(set(names)) != len(names):
                raise ValueError("model.joblib contains invalid feature_names.")
        if not callable(getattr(model, "predict_proba", None)) or names is None:
            raise ValueError(
                "model.joblib must contain a predict_proba estimator and its ordered feature_names."
            )

        _MODEL = model
        _MODEL_FEATURE_NAMES = names
        _MODEL_LOADED = True
        return _MODEL, _MODEL_FEATURE_NAMES


def _get_latest_evaluation(cursor, user_id):
    cursor.execute(
        '''
        SELECT "score", "rubricJson"
        FROM "AiEvaluation"
        WHERE "userId" = %s
        ORDER BY "createdAt" DESC
        LIMIT 1
        ''',
        (user_id,),
    )
    return cursor.fetchone()


def _record_decision(user_id, features, source, confidence=None, recommended_track=None):
    connection = _connect_database()
    try:
        with connection.cursor() as cursor:
            cursor.execute(
                '''
                INSERT INTO "RecommendationDecision"
                    ("id", "userId", "featureSnapshot", "source", "confidence", "recommendedTrack")
                VALUES (%s, %s, %s::jsonb, %s, %s, %s)
                ''',
                (
                    str(uuid.uuid4()),
                    user_id,
                    json.dumps(features, allow_nan=False),
                    source,
                    confidence,
                    recommended_track,
                ),
            )
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def _fallback_response():
    return {"fallback_to_llm": True, "source": "llm"}


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        if urllib.parse.urlsplit(self.path).path != "/api/recommend":
            _json_response(self, 404, {"error": "Not found."})
            return

        try:
            payload = _read_request_json(self)
            user_id = _authenticated_user_id(self)
            behavioral_features = payload.get("behavioral_features")
            if not isinstance(behavioral_features, dict):
                raise RequestError(400, "behavioral_features must be a JSON object.")

            features = {}
            _flatten_numeric(behavioral_features, "", features)

            model, feature_names = _load_model()
            connection = _connect_database()
            try:
                with connection.cursor() as cursor:
                    evaluation = _get_latest_evaluation(cursor, user_id)
            finally:
                connection.close()

            if evaluation is not None:
                score, rubric = evaluation
                features["evaluation_score"] = float(score)
                if isinstance(rubric, str):
                    rubric = json.loads(rubric)
                if isinstance(rubric, dict):
                    _flatten_numeric(rubric, "evaluation_rubric", features, allow_non_numeric=True)
                elif rubric is not None:
                    raise RequestError(503, "The latest evaluation rubric has an unsupported shape.")

            if model is None:
                _record_decision(user_id, features, "llm")
                _json_response(self, 200, _fallback_response())
                return

            missing_features = [name for name in feature_names if name not in features]
            if missing_features:
                logging.info(
                    "Recommendation fallback: model features missing (%d).",
                    len(missing_features),
                )
                _record_decision(user_id, features, "llm")
                _json_response(self, 200, _fallback_response())
                return

            feature_row = np.asarray(
                [[features[name] for name in feature_names]],
                dtype=np.float64,
            )
            probabilities = np.asarray(model.predict_proba(feature_row), dtype=np.float64)
            classes = getattr(model, "classes_", None)
            if (
                probabilities.ndim != 2
                or probabilities.shape[0] != 1
                or classes is None
                or probabilities.shape[1] != len(classes)
                or not np.isfinite(probabilities).all()
            ):
                raise ValueError("model.joblib returned an invalid probability result.")

            class_index = int(np.argmax(probabilities[0]))
            confidence = float(probabilities[0, class_index])
            if confidence < _CONFIDENCE_THRESHOLD:
                _record_decision(user_id, features, "llm")
                _json_response(self, 200, _fallback_response())
                return

            recommended_track = classes[class_index]
            if hasattr(recommended_track, "item"):
                recommended_track = recommended_track.item()
            if not isinstance(recommended_track, str) or not recommended_track:
                raise ValueError("model.joblib classes must be non-empty track slugs.")

            _record_decision(
                user_id,
                features,
                "ml",
                confidence,
                recommended_track,
            )
            _json_response(
                self,
                200,
                {
                    "recommended_track": recommended_track,
                    "confidence": confidence,
                    "source": "ml",
                },
            )
        except RequestError as exc:
            _json_response(self, exc.status, {"error": str(exc)})
        except psycopg2.Error as exc:
            logging.exception("Recommendation database query failed.")
            _json_response(self, 503, {"error": "Recommendation data is temporarily unavailable."})
        except (ValueError, TypeError, json.JSONDecodeError) as exc:
            logging.exception("Recommendation inference failed.")
            _json_response(self, 500, {"error": "Recommendation inference is misconfigured."})

    def do_GET(self):
        _json_response(
            self,
            405,
            {"error": "Method not allowed."},
            headers={"Allow": "POST"},
        )

    def do_PUT(self):
        self.do_GET()

    def do_PATCH(self):
        self.do_GET()

    def do_DELETE(self):
        self.do_GET()

    def log_message(self, format_string, *args):
        logging.info("recommend %s - %s", self.address_string(), format_string % args)
