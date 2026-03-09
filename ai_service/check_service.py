import os
import signal
import subprocess
import time
import urllib.request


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
        for _ in range(60):
            try:
                with urllib.request.urlopen("http://127.0.0.1:8000/health", timeout=2) as response:
                    body = response.read().decode("utf-8")
                    print(body)
                    return 0
            except Exception:
                time.sleep(1)
        print("Health check failed: timeout waiting for server readiness.")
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
