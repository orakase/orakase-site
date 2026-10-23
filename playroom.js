(() => {
  'use strict';

  const canvas = document.getElementById('lab-canvas');
  const startButton = document.getElementById('lab-start');
  const pauseButton = document.getElementById('lab-pause');
  const leftButton = document.getElementById('lab-left');
  const rightButton = document.getElementById('lab-right');
  const angleControl = document.getElementById('lab-angle');
  const stepButton = document.getElementById('lab-step');
  const status = document.getElementById('lab-status');
  const comboOutput = document.getElementById('lab-combo');
  const timeOutput = document.getElementById('lab-time');
  const modeLabel = document.getElementById('lab-mode');
  const hint = document.getElementById('lab-hint');
  const required = [canvas, startButton, pauseButton, leftButton, rightButton,
    angleControl, stepButton, status, comboOutput, timeOutput, modeLabel, hint];
  if (required.some(element => !element)) return;

  const context = canvas.getContext('2d');
  if (!context) return;

  const SIZE = 512;
  const CENTER = SIZE / 2;
  const HALF_BOX = 155;
  const BALL_RADIUS = 8;
  const WALL_LIMIT = HALF_BOX - BALL_RADIUS;
  const TARGET_RADIUS = 16;
  const RUN_SECONDS = 12;
  const DEMO_SECONDS = 3;
  const WALL_SPEED = 0.22;
  const STEP = 1 / 120;
  const TARGETS = [[100, -98], [100, 98], [-100, 100], [-100, -76]];
  const LAUNCHES = [
    { p: [-70, -12], v: [135, -66] },
    { p: [-75, 12], v: [135, 66] },
    { p: [75, -12], v: [-135, 66] },
    { p: [75, 12], v: [-135, -66] }
  ];
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reduceQuery.matches;
  let angle = 0;
  let targetIndex = 0;
  let combo = 0;
  let remaining = RUN_SECONDS;
  let runMode = 'idle';
  let demoPlayed = false;
  let canvasVisible = false;
  let frameId = 0;
  let lastFrameTime = 0;
  let displayTime = '';
  let dragPointer = null;
  let dragX = 0;
  let ball = { x: 0, y: 0, vx: 0, vy: 0 };
  const trail = [];

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function rotate(x, y, radians) {
    const c = Math.cos(radians);
    const s = Math.sin(radians);
    return { x: x * c - y * s, y: x * s + y * c };
  }

  function normalizeAngle(radians) {
    const turn = Math.PI * 2;
    return ((radians % turn) + turn) % turn;
  }

  function degrees() {
    return Math.round(normalizeAngle(angle) * 180 / Math.PI) % 360;
  }

  function syncAngleControl() {
    angleControl.value = String(degrees());
  }

  function setAngle(value) {
    const min = Number(angleControl.min || 0);
    const max = Number(angleControl.max || 360);
    angle = normalizeAngle(clamp(Number(value) || 0, min, max) * Math.PI / 180);
    syncAngleControl();
    if (!frameId) draw();
  }

  function resetBall(index) {
    const launch = LAUNCHES[index];
    const p = rotate(launch.p[0], launch.p[1], angle);
    const v = rotate(launch.v[0], launch.v[1], angle);
    ball = {
      x: p.x,
      y: p.y,
      vx: v.x - WALL_SPEED * p.y,
      vy: v.y + WALL_SPEED * p.x
    };
  }

  function updateTimeDisplay(force = false) {
    const amount = Math.max(0, Math.ceil(remaining - 0.0001));
    const value = reducedMotion ? `${amount}턴` : `${amount}초`;
    if (force || value !== displayTime) {
      timeOutput.textContent = value;
      displayTime = value;
    }
  }

  function updateControls() {
    const isPlaying = runMode === 'playing';
    const isPaused = runMode === 'paused';
    startButton.hidden = reducedMotion;
    pauseButton.hidden = reducedMotion;
    stepButton.hidden = !reducedMotion;
    startButton.disabled = reducedMotion || isPlaying;
    startButton.textContent = runMode === 'ended' ? '다시 시작' : (isPaused ? '계속하기' : '12초 시작');
    pauseButton.disabled = !isPlaying && !isPaused;
    pauseButton.textContent = isPaused ? '계속하기' : '일시정지';
    pauseButton.setAttribute('aria-pressed', String(isPaused));
    stepButton.disabled = !reducedMotion || isPlaying || runMode === 'demo' || (remaining <= 0 && runMode !== 'ended');
    stepButton.textContent = runMode === 'ended' ? '다시하기' : '공 보내기 · 1초';
    modeLabel.textContent = reducedMotion ? '한 번에 1초' : '12초 반사 실험';
    updateTimeDisplay();
  }

  function announce(message) {
    status.textContent = message;
  }

  function setHint(message) {
    hint.textContent = message;
  }

  function resetSession() {
    combo = 0;
    targetIndex = 0;
    remaining = RUN_SECONDS;
    trail.length = 0;
    comboOutput.textContent = '0';
    resetBall(targetIndex);
    updateTimeDisplay(true);
  }

  function stopFrame() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    lastFrameTime = 0;
  }

  function endRun() {
    stopFrame();
    remaining = 0;
    runMode = 'ended';
    updateControls();
    announce(`${reducedMotion ? '12턴' : '12초'} 종료. 최종 콤보 ${combo}.`);
    setHint('한 번 더? 각도를 바꿔 다시 도전해 보세요.');
    draw();
  }

  function pauseRun(reason) {
    if (runMode === 'demo') {
      demoPlayed = true;
      stopFrame();
      runMode = 'idle';
      updateControls();
      setHint(reason || '소개 동작을 멈췄습니다. 실험은 시작 버튼을 눌러 직접 시작하세요.');
      draw();
      return;
    }
    if (runMode !== 'playing') return;
    stopFrame();
    runMode = 'paused';
    updateControls();
    announce('일시정지. 계속하기로 이어갈 수 있습니다.');
    setHint(reason || (reducedMotion
      ? '일시정지했습니다. 공 보내기를 눌러 한 번에 1초씩 진행할 수 있습니다.'
      : '일시정지했습니다. 계속하기를 누르면 남은 시간부터 이어집니다.'));
    draw();
  }

  function beginSession() {
    stopFrame();
    resetSession();
    runMode = 'playing';
    announce('12초 실험 시작. 타깃을 맞히면 콤보가 올라갑니다.');
    setHint('벽을 드래그하거나 화살표 키로 돌려 공의 반사 방향을 바꿔 보세요.');
    updateControls();
    lastFrameTime = performance.now();
    frameId = requestAnimationFrame(tick);
  }

  function resumeSession() {
    if (document.hidden || !canvasVisible) {
      setHint('실험판이 보이는 곳에서 계속하기를 눌러 주세요.');
      return;
    }
    runMode = 'playing';
    setHint('남은 실험을 이어갑니다.');
    updateControls();
    lastFrameTime = performance.now();
    frameId = requestAnimationFrame(tick);
  }

  function hitTarget() {
    if (runMode !== 'demo') {
      combo += 1;
      comboOutput.textContent = String(combo);
      announce(`타깃 적중. 콤보 ${combo}.`);
    }
    targetIndex = (targetIndex + 1) % TARGETS.length;
    trail.length = 0;
    resetBall(targetIndex);
  }

  function physicsStep(delta, keepTrail) {
    angle = normalizeAngle(angle + WALL_SPEED * delta);
    const localPosition = rotate(ball.x, ball.y, -angle);
    const frameVx = -WALL_SPEED * ball.y;
    const frameVy = WALL_SPEED * ball.x;
    const localVelocity = rotate(ball.vx - frameVx, ball.vy - frameVy, -angle);
    localPosition.x += localVelocity.x * delta;
    localPosition.y += localVelocity.y * delta;

    if (localPosition.x > WALL_LIMIT) {
      localPosition.x = WALL_LIMIT;
      localVelocity.x = -Math.abs(localVelocity.x);
    } else if (localPosition.x < -WALL_LIMIT) {
      localPosition.x = -WALL_LIMIT;
      localVelocity.x = Math.abs(localVelocity.x);
    }
    if (localPosition.y > WALL_LIMIT) {
      localPosition.y = WALL_LIMIT;
      localVelocity.y = -Math.abs(localVelocity.y);
    } else if (localPosition.y < -WALL_LIMIT) {
      localPosition.y = -WALL_LIMIT;
      localVelocity.y = Math.abs(localVelocity.y);
    }

    const worldPosition = rotate(localPosition.x, localPosition.y, angle);
    const worldVelocity = rotate(localVelocity.x, localVelocity.y, angle);
    ball.x = worldPosition.x;
    ball.y = worldPosition.y;
    ball.vx = worldVelocity.x - WALL_SPEED * worldPosition.y;
    ball.vy = worldVelocity.y + WALL_SPEED * worldPosition.x;

    if (keepTrail && !reducedMotion) {
      trail.push({ x: ball.x, y: ball.y });
      if (trail.length > 10) trail.shift();
    }

    const target = TARGETS[targetIndex];
    if (Math.hypot(localPosition.x - target[0], localPosition.y - target[1]) <= BALL_RADIUS + TARGET_RADIUS) {
      hitTarget();
    }
  }

  function advancePhysics(seconds, keepTrail) {
    let left = seconds;
    while (left > 0) {
      const delta = Math.min(STEP, left);
      physicsStep(delta, keepTrail);
      left -= delta;
    }
  }

  function tick(now) {
    frameId = 0;
    if (document.hidden || !canvasVisible || (runMode !== 'playing' && runMode !== 'demo')) {
      pauseRun('실험판을 벗어나 동작을 멈췄습니다. 계속하기를 눌러 이어갈 수 있습니다.');
      return;
    }

    const wallDelta = Math.max(0, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    const physicsDelta = Math.min(wallDelta, 0.12);
    advancePhysics(physicsDelta, runMode !== 'demo');

    if (runMode === 'demo') {
      remaining = RUN_SECONDS;
      updateTimeDisplay(true);
      demoElapsed += wallDelta;
      if (demoElapsed >= DEMO_SECONDS) {
        stopFrame();
        runMode = 'idle';
        updateControls();
        setHint('소개 동작이 끝났습니다. 점수는 0이며, 실험은 시작 버튼을 눌러 직접 시작하세요.');
        draw();
        return;
      }
    } else {
      remaining = Math.max(0, remaining - wallDelta);
      updateTimeDisplay();
      if (remaining <= 0) {
        endRun();
        return;
      }
    }
    syncAngleControl();
    draw();
    frameId = requestAnimationFrame(tick);
  }

  let demoElapsed = 0;
  function startDemo() {
    if (demoPlayed || reducedMotion || document.hidden || !canvasVisible || runMode !== 'idle') return;
    demoPlayed = true;
    demoElapsed = 0;
    targetIndex = 0;
    combo = 0;
    comboOutput.textContent = '0';
    trail.length = 0;
    resetBall(targetIndex);
    runMode = 'demo';
    setHint('3초 미리보기입니다. 이 동작은 점수에 포함되지 않습니다.');
    updateControls();
    lastFrameTime = performance.now();
    frameId = requestAnimationFrame(tick);
  }

  function updateVisibility() {
    const rect = canvas.getBoundingClientRect();
    canvasVisible = rect.bottom > 0 && rect.top < window.innerHeight;
    if (!canvasVisible && (runMode === 'playing' || runMode === 'demo')) {
      pauseRun('화면이 실험판을 벗어나 동작을 멈췄습니다. 계속하기를 눌러 이어갈 수 있습니다.');
    } else if (canvasVisible && runMode === 'idle') {
      startDemo();
    }
  }

  function render() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(SIZE * pixelRatio);
    if (canvas.width !== width || canvas.height !== width) {
      canvas.width = width;
      canvas.height = width;
    }
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function draw() {
    render();
    context.clearRect(0, 0, SIZE, SIZE);
    context.save();
    context.translate(CENTER, CENTER);

    context.save();
    context.rotate(angle);
    context.strokeStyle = '#2fe4cd';
    context.lineWidth = 4;
    context.strokeRect(-HALF_BOX, -HALF_BOX, HALF_BOX * 2, HALF_BOX * 2);
    const target = TARGETS[targetIndex];
    context.beginPath();
    context.arc(target[0], target[1], TARGET_RADIUS, 0, Math.PI * 2);
    context.fillStyle = '#ff8045';
    context.fill();
    context.strokeStyle = '#242923';
    context.lineWidth = 2;
    context.stroke();
    context.beginPath();
    context.moveTo(target[0] - 6, target[1]);
    context.lineTo(target[0] + 6, target[1]);
    context.moveTo(target[0], target[1] - 6);
    context.lineTo(target[0], target[1] + 6);
    context.stroke();
    context.restore();

    if (!reducedMotion) {
      trail.forEach((point, index) => {
        const alpha = ((index + 1) / trail.length) * 0.42;
        context.beginPath();
        context.arc(point.x, point.y, BALL_RADIUS * (0.28 + 0.5 * (index + 1) / trail.length), 0, Math.PI * 2);
        context.fillStyle = `rgba(198, 218, 185, ${alpha})`;
        context.fill();
      });
    }
    context.beginPath();
    context.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    context.fillStyle = '#e8ff58';
    context.fill();
    context.restore();
  }

  function adjustAngle(amount) {
    setAngle(degrees() + amount);
  }

  leftButton.addEventListener('click', () => adjustAngle(-5));
  rightButton.addEventListener('click', () => adjustAngle(5));
  angleControl.addEventListener('input', () => setAngle(angleControl.value));
  canvas.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') {
      event.preventDefault();
      adjustAngle(-3);
    } else if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') {
      event.preventDefault();
      adjustAngle(3);
    } else if (event.key === ' ' && !event.repeat) {
      event.preventDefault();
      if (reducedMotion) stepButton.click();
      else if (runMode === 'playing') pauseRun();
      else if (runMode === 'paused') resumeSession();
      else beginSession();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      pauseRun();
    }
  });

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary) return;
    dragPointer = event.pointerId;
    dragX = event.clientX;
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== dragPointer) return;
    const delta = event.clientX - dragX;
    dragX = event.clientX;
    setAngle(degrees() + delta * 0.45);
  });
  const releaseDrag = event => {
    if (event.pointerId !== dragPointer) return;
    dragPointer = null;
  };
  canvas.addEventListener('pointerup', releaseDrag);
  canvas.addEventListener('pointercancel', releaseDrag);
  canvas.addEventListener('lostpointercapture', releaseDrag);

  startButton.addEventListener('click', () => {
    if (reducedMotion) return;
    if (runMode === 'demo') {
      demoPlayed = true;
      stopFrame();
      runMode = 'idle';
      beginSession();
      return;
    }
    if (runMode === 'paused') {
      resumeSession();
      return;
    }
    if (runMode === 'ended' || runMode === 'idle') beginSession();
  });
  pauseButton.addEventListener('click', () => {
    if (runMode === 'playing') pauseRun();
    else if (runMode === 'paused') resumeSession();
  });
  stepButton.addEventListener('click', () => {
    if (!reducedMotion || document.hidden || !canvasVisible) return;
    if (runMode === 'idle' || runMode === 'ended') {
      resetSession();
      runMode = 'step';
      setHint('각도를 바꾸고 공을 보내 타깃을 맞혀보세요.');
      announce('1초씩 시작. 타깃을 맞히면 콤보가 올라갑니다.');
    } else if (runMode === 'paused') {
      runMode = 'step';
    }
    if (runMode !== 'step' || remaining <= 0) return;
    advancePhysics(1, false);
    remaining = Math.max(0, remaining - 1);
    updateTimeDisplay(true);
    syncAngleControl();
    draw();
    if (remaining <= 0) endRun();
    else updateControls();
  });

  function onMotionChange(event) {
    reducedMotion = event.matches;
    if (reducedMotion) {
      if (runMode === 'demo') pauseRun('모션 줄이기 설정에 따라 자동 소개를 멈췄습니다.');
      else if (runMode === 'playing') pauseRun('모션 줄이기 설정에 따라 일시정지했습니다. 공 보내기로 한 번에 1초씩 진행할 수 있습니다.');
      trail.length = 0;
    } else if (runMode === 'step') {
      runMode = 'paused';
      setHint('모션 설정이 바뀌었습니다. 계속하기를 누르면 남은 시간을 이어갑니다.');
    }
    updateControls();
    draw();
  }

  if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', onMotionChange);
  else if (reduceQuery.addListener) reduceQuery.addListener(onMotionChange);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseRun('탭이 숨겨져 실험을 멈췄습니다. 돌아온 뒤 계속하기를 눌러 이어가세요.');
    else updateVisibility();
  });
  window.addEventListener('scroll', updateVisibility, { passive: true });
  window.addEventListener('resize', updateVisibility, { passive: true });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      const entry = entries[0];
      if (!entry) return;
      canvasVisible = entry.isIntersecting && entry.intersectionRatio > 0;
      if (!canvasVisible && (runMode === 'playing' || runMode === 'demo')) {
        pauseRun('화면이 실험판을 벗어나 동작을 멈췄습니다. 계속하기를 눌러 이어갈 수 있습니다.');
      } else if (canvasVisible && runMode === 'idle') {
        startDemo();
      }
    }, { threshold: 0.01 });
    observer.observe(canvas);
  }

  resetBall(targetIndex);
  syncAngleControl();
  updateControls();
  setHint(reducedMotion
    ? '모션 줄이기 모드입니다. 각도를 맞춘 뒤 공 보내기를 눌러 1초씩 계산하세요.'
    : '드래그 또는 좌우 조작으로 벽을 돌리고, 반사된 공으로 점선을 맞혀 보세요.');
  updateVisibility();
  draw();
})();
