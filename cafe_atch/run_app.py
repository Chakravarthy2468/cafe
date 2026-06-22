import os
import subprocess
import sys
import time
import webbrowser
import urllib.request
import zipfile
import shutil

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    backend_dir = os.path.join(base_dir, "Backend")
    frontend_dir = os.path.join(base_dir, "FRONTEND")

    uv_dir = os.path.join(backend_dir, ".uv")
    uv_exe = os.path.join(uv_dir, "uv.exe")

    print("\n[1/4] Preparing ultra-fast package manager (uv)...")
    if not os.path.exists(uv_exe):
        try:
            os.makedirs(uv_dir, exist_ok=True)
            url = "https://github.com/astral-sh/uv/releases/latest/download/uv-x86_64-pc-windows-msvc.zip"
            zip_path = os.path.join(uv_dir, "uv.zip")
            urllib.request.urlretrieve(url, zip_path)
            with zipfile.ZipFile(zip_path, 'r') as zip_ref:
                zip_ref.extractall(uv_dir)
            for root, dirs, files in os.walk(uv_dir):
                if "uv.exe" in files:
                    shutil.move(os.path.join(root, "uv.exe"), uv_exe)
                    break
            if os.path.exists(zip_path):
                os.remove(zip_path)
        except Exception as e:
            print(f"Failed to download uv: {e}")
            sys.exit(1)

    venv_dir = os.path.join(backend_dir, "uv_venv")
    
    print("\n[2/4] Setting up Python virtual environment...")
    if not os.path.exists(venv_dir):
        subprocess.run([uv_exe, "venv", "uv_venv"], cwd=backend_dir)
    
    python_exe = os.path.join(venv_dir, "Scripts", "python.exe")

    print("\n[3/4] Installing backend dependencies (this will be very fast and avoids Memory Errors)...")
    env = os.environ.copy()
    env["VIRTUAL_ENV"] = venv_dir
    pip_result = subprocess.run([uv_exe, "pip", "install", "-r", "requirements.txt"], cwd=backend_dir, env=env)
    
    if pip_result.returncode != 0:
        print("Failed to install backend requirements!")
        sys.exit(1)

    print("\n[4/4] Starting Backend and Frontend servers...")
    backend_process = subprocess.Popen(
        [python_exe, "-m", "uvicorn", "main:app", "--reload", "--host", "127.0.0.1", "--port", "8000"],
        cwd=backend_dir
    )

    time.sleep(4)
    if backend_process.poll() is not None:
        print("Backend server crashed immediately! Check the terminal for errors.")
        sys.exit(1)

    # Use shell=True so 'npm' command works correctly
    frontend_process = subprocess.Popen(
        ["npm", "run", "web"],
        cwd=frontend_dir,
        shell=True
    )

    time.sleep(5)
    print("\n--- Success! Both servers are running. Press Ctrl+C to stop ---")
    webbrowser.open("http://localhost:8081")

    try:
        backend_process.wait()
        frontend_process.wait()
    except KeyboardInterrupt:
        print("\nShutting down servers...")
        backend_process.terminate()
        frontend_process.terminate()
        sys.exit(0)

if __name__ == "__main__":
    main()
