# 勇者經紀人 講話聲（方絢 12/20「講話時噠噠噠」→ 選「講話 A 軟軟的嘟嘟聲」）：一個字一聲，遊戲裡照男女調音高
# 用法：python3 tools/sfx/talk.py sfx
import numpy as np, subprocess, sys, wave
SR = 44100; f = 330; L = int(.07 * SR); t = np.arange(L) / SR
y = (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) + .25 * np.sin(6 * np.pi * f * t)) * np.minimum(t / .004, 1) * np.exp(-t * 45)
y = y / np.abs(y).max() * .85; pcm = (y * 32767).astype(np.int16)
with wave.open('/tmp/talk.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/talk.wav', '-b:a', '64k', sys.argv[1] + '/talk.mp3'], check=True, stdin=subprocess.DEVNULL)
