import os
import signal
import subprocess
import time
import urllib.request


def wait_for_url(url: str, retries: int = 60) -> str | None:
    for _ in range(retries):
        try:
            with urllib.request.urlopen(url, timeout=2) as response:
                return response.read().decode("utf-8", errors="ignore")
        except Exception:
            time.sleep(1)
    return None


def main() -> int:
    env = os.environ.copy()
    env["PYTHONIOENCODING"] = "utf-8"
    process = subprocess.Popen(
        [
            r"C:\Users\sanja\AppData\Local\Programs\Python\Python312\python.exe",
            "-m",
            "uvicorn",
            "main:app",
            "--host",
            "127.0.0.1",
            "--port",
            "8000",
        ],
        env=env,
    )

    try:
        health = wait_for_url("http://127.0.0.1:8000/health")
        docs = wait_for_url("http://127.0.0.1:8000/docs")
        if health and docs and "Swagger UI" in docs:
            print("OK /health and /docs")
            return 0
        print("Failed to verify /health or /docs")
        return 1
    finally:
        if process.poll() is None:
            process.send_signal(signal.SIGTERM)
            try:
                process.wait(timeout=10)
            except subprocess.TimeoutExpired:
                process.kill()


if __name__ == "__main__":
    raise SystemExit(main())
