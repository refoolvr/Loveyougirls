(function () {
  const $ = (id) => document.getElementById(id);
  const slider = $("closenessSlider"), percentDisplay = $("percentDisplay");
  const hugBtn = $("hugBtn"), apartBtn = $("apartBtn");
  const statusBadge = $("statusBadge"), statusText = $("statusText");
  const stageCard = $("stageCard"), friendshipAura = $("friendshipAura");
  const sceneSvg = $("scene");
  const dalalGroup = $("dalalGroup"), rafeefGroup = $("rafeefGroup");
  const dalalBuddy = $("dalalBuddy"), ranaBuddy = $("ranaBuddy"), rafeefBuddy = $("rafeefBuddy");
  const ghastMouth = $("ghastMouth"), ghastBrowL = $("ghastBrowL"), ghastBrowR = $("ghastBrowR"), ghastHeart = $("ghastHeart");
  const ghastEyesNormal = $("ghastEyesNormal"), ghastEyesHappy = $("ghastEyesHappy");
  const buddiesHappyHearts = $("buddiesHappyHearts");
  const shadowDalal = $("shadowDalal"), shadowRafeef = $("shadowRafeef");
  const dalalInnerArm = $("dalalInnerArm"), ranaLeftArm = $("ranaLeftArm");
  const ranaRightArm = $("ranaRightArm"), rafeefInnerArm = $("rafeefInnerArm");
  const dalalHeadHearts = $("dalalHeadHearts"), ranaHeadHearts = $("ranaHeadHearts");
  const rafeefHeadHearts = $("rafeefHeadHearts"), joinedHandsHearts = $("joinedHandsHearts");
  const floatingDecor = $("floatingDecor");

  const rafeefMsg = $("rafeefMsg");
  const ranaMsg = $("ranaMsg");
  const dalalMsg = $("dalalMsg");

  const bgMusic = $("bgMusic");
  const soundToggleBtn = $("soundToggleBtn");

  // Natural warm fair skin tone for Rafeef (lighter than Dalal & Rana without looking ghostly)
  const RAFEEF_SKIN = "#fcebe0";
  const LIPSTICK_COLOR = "#FFC9C0";

  function applyRafeefNaturalSkin() {
    if (!rafeefGroup) return;
    rafeefGroup.querySelectorAll("rect, path, circle, ellipse").forEach((el) => {
      const fill = (el.getAttribute("fill") || "").toLowerCase();
      if (fill === "#fff9f7") {
        el.setAttribute("fill", RAFEEF_SKIN);
      }
    });
  }

  function applyLipstick() {
    const lipstickTargets = [$("dalalMouth"), $("ranaMouth"), $("rafeefMouth")];
    lipstickTargets.forEach((mouthEl) => {
      if (!mouthEl) return;
      mouthEl.setAttribute("fill", LIPSTICK_COLOR);
      mouthEl.setAttribute("stroke", "#b87a74");
      mouthEl.setAttribute("stroke-width", "1.15");
      mouthEl.setAttribute("stroke-linejoin", "round");
    });
  }

  const girls = [
    {mouth:$("dalalMouth"),browL:$("dalalBrowL"),browR:$("dalalBrowR"),tears:$("dalalTears"),blush:[...$("dalalGroup").querySelectorAll(".blush")]},
    {mouth:$("ranaMouth"),browL:$("ranaBrowL"),browR:$("ranaBrowR"),tears:$("ranaTears"),blush:[...$("ranaGroup").querySelectorAll(".blush")]},
    {mouth:$("rafeefMouth"),browL:$("rafeefBrowL"),browR:$("rafeefBrowR"),tears:$("rafeefTears"),blush:[...$("rafeefGroup").querySelectorAll(".blush")]}
  ];

  applyRafeefNaturalSkin();
  applyLipstick();

  let currentValue = 0, animFrame = null;
  let creeperFollowX = 57, creeperFollowY = 214;
  let ghastFollowX = 432, ghastFollowY = 94, buddiesRafId = null;
  let userMutedManually = false;

  let sequenceActive = false;
  let othersTimer = null;

  const clamp = v => Math.max(0, Math.min(1, v));
  const lerp = (a,b,t) => a + (b-a)*t;

  function syncSoundUI(isPlaying) {
    if (!soundToggleBtn) return;
    soundToggleBtn.classList.toggle("playing", isPlaying);
    soundToggleBtn.setAttribute("aria-pressed", String(isPlaying));
    soundToggleBtn.textContent = "♡";
  }

  async function tryAutoplayMusic() {
    if (!bgMusic || userMutedManually) return false;
    try {
      await bgMusic.play();
      syncSoundUI(true);
      return true;
    } catch (err) {
      syncSoundUI(false);
      return false;
    }
  }

  if (bgMusic && soundToggleBtn) {
    bgMusic.loop = true;
    bgMusic.autoplay = true;

    bgMusic.addEventListener("play", () => syncSoundUI(true));
    bgMusic.addEventListener("pause", () => syncSoundUI(false));
    bgMusic.addEventListener("ended", () => {
      if (userMutedManually) return;
      bgMusic.currentTime = 0;
      bgMusic.play().catch(() => {});
    });

    soundToggleBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (bgMusic.paused) {
        userMutedManually = false;
        try {
          await bgMusic.play();
          syncSoundUI(true);
        } catch (err) {
          syncSoundUI(false);
        }
      } else {
        userMutedManually = true;
        bgMusic.pause();
        syncSoundUI(false);
      }
    });

    const unlockOnFirstInteraction = async () => {
      if (userMutedManually || !bgMusic.paused) return;
      const started = await tryAutoplayMusic();
      if (started) {
        document.removeEventListener("pointerdown", unlockOnFirstInteraction);
        document.removeEventListener("keydown", unlockOnFirstInteraction);
      }
    };

    document.addEventListener("pointerdown", unlockOnFirstInteraction, { passive: true });
    document.addEventListener("keydown", unlockOnFirstInteraction);

    window.addEventListener("DOMContentLoaded", () => {
      tryAutoplayMusic();
    });
    tryAutoplayMusic();
  }

  function positionStaticBubbles(dalalX, rafeefX) {
    const toPctX = (x) => `${((x / 500) * 100).toFixed(2)}%`;
    const toPctY = (y) => `${((y / 296) * 100).toFixed(2)}%`;

    if (rafeefMsg) {
      rafeefMsg.style.setProperty("--bx", toPctX(rafeefX + 54));
      rafeefMsg.style.setProperty("--by", toPctY(146));
    }

    if (dalalMsg) {
      dalalMsg.style.setProperty("--bx", toPctX(dalalX - 54));
      dalalMsg.style.setProperty("--by", toPctY(146));
    }

    if (ranaMsg) {
      ranaMsg.style.setProperty("--bx", toPctX(250));
      ranaMsg.style.setProperty("--by", toPctY(34));
    }
  }

  function updateChatSequence(shouldShow) {
    if (!rafeefMsg || !ranaMsg || !dalalMsg) return;

    if (shouldShow) {
      if (!sequenceActive) {
        sequenceActive = true;
        rafeefMsg.classList.add("visible");
        ranaMsg.classList.remove("visible");
        dalalMsg.classList.remove("visible");

        clearTimeout(othersTimer);
        othersTimer = setTimeout(() => {
          if (!sequenceActive) return;
          ranaMsg.classList.add("visible");
          dalalMsg.classList.add("visible");
        }, 500);
      }
    } else {
      sequenceActive = false;
      clearTimeout(othersTimer);
      othersTimer = null;
      rafeefMsg.classList.remove("visible");
      ranaMsg.classList.remove("visible");
      dalalMsg.classList.remove("visible");
    }
  }

  function tickBuddiesFollow() {
    const t = clamp(currentValue / 100);
    const gatherT = clamp((t - 0.65) / 0.35);

    const dalalX = lerp(105, 200, t);
    const creeperBehindX = dalalX - 48;
    const creeperBehindY = 214;
    const creeperClusterX = 214;
    const creeperClusterY = 240;

    creeperFollowX += (lerp(creeperBehindX, creeperClusterX, gatherT) - creeperFollowX) * 0.055;
    creeperFollowY += (lerp(creeperBehindY, creeperClusterY, gatherT) - creeperFollowY) * 0.055;
    dalalBuddy.setAttribute("transform", `translate(${creeperFollowX.toFixed(2)} ${creeperFollowY.toFixed(2)})`);

    const rafeefX = lerp(395, 300, t);
    const ghastAsideX = rafeefX + lerp(37, 26, t);
    const ghastAsideY = lerp(94, 88, t);
    const ghastClusterX = 274;
    const ghastClusterY = 212;

    ghastFollowX += (lerp(ghastAsideX, ghastClusterX, gatherT) - ghastFollowX) * 0.05;
    ghastFollowY += (lerp(ghastAsideY, ghastClusterY, gatherT) - ghastFollowY) * 0.05;
    rafeefBuddy.setAttribute("transform", `translate(${ghastFollowX.toFixed(2)} ${ghastFollowY.toFixed(2)})`);

    buddiesRafId = requestAnimationFrame(tickBuddiesFollow);
  }

  function updateScene(val) {
    currentValue = val;
    const t = clamp(val / 100);
    const activeColor = val >= 85 ? "#ec6fa4" : "#527de0";
    slider.style.background = `linear-gradient(90deg,${activeColor} 0%,${activeColor} ${val}%,#e1dce8 ${val}%,#e1dce8 100%)`;
    percentDisplay.textContent = `${Math.round(val)} %`;
    percentDisplay.classList.toggle("full", val >= 90);
    slider.classList.toggle("happy-thumb", val >= 90);

    const dalalX = lerp(105, 200, t), rafeefX = lerp(395, 300, t);
    dalalGroup.setAttribute("transform", `translate(${dalalX.toFixed(2)} 0)`);
    rafeefGroup.setAttribute("transform", `translate(${rafeefX.toFixed(2)} 0)`);
    shadowDalal.setAttribute("cx", dalalX.toFixed(2));
    shadowRafeef.setAttribute("cx", rafeefX.toFixed(2));

    positionStaticBubbles(dalalX, rafeefX);
    updateChatSequence(val >= 70);

    const gatherT = clamp((t - 0.55) / 0.45);
    const endermanX = lerp(277, 246, gatherT);
    const endermanY = lerp(211, 237, gatherT);
    ranaBuddy.setAttribute("transform", `translate(${endermanX.toFixed(2)} ${endermanY.toFixed(2)})`);

    const ghastHappyT = clamp((t - 0.5) / 0.35);
    const ghastMouthCtrlY = lerp(19.5, 25.5, ghastHappyT);
    ghastMouth.setAttribute("d", `M11 22.5 Q14,${ghastMouthCtrlY.toFixed(2)} 17 22.5`);
    ghastMouth.setAttribute("stroke", ghastHappyT >= 0.5 ? "#e86aa1" : "#8a829c");

    const browSadOpacity = (1 - ghastHappyT).toFixed(2);
    ghastBrowL.setAttribute("opacity", browSadOpacity);
    ghastBrowR.setAttribute("opacity", browSadOpacity);
    ghastEyesNormal.setAttribute("opacity", (1 - ghastHappyT).toFixed(2));
    ghastEyesHappy.setAttribute("opacity", ghastHappyT.toFixed(2));
    ghastHeart.setAttribute("opacity", lerp(0.3, 1, ghastHappyT).toFixed(2));

    const buddyJoyOpacity = clamp((t - 0.78) / 0.22);
    buddiesHappyHearts.setAttribute("opacity", buddyJoyOpacity.toFixed(2));
    sceneSvg.classList.toggle("buddies-happy", t >= 0.8);

    const holdT = clamp((t - .65) / .35);
    const armAngle = lerp(0, 12, holdT);
    dalalInnerArm.setAttribute("transform", `rotate(${-armAngle},14,130)`);
    ranaLeftArm.setAttribute("transform", `rotate(${armAngle},-14,130)`);
    ranaRightArm.setAttribute("transform", `rotate(${-armAngle},14,130)`);
    rafeefInnerArm.setAttribute("transform", `rotate(${armAngle},-16,128)`);

    const mouthCtrlY = lerp(101.2,109.6,t), mouthCornerY = lerp(105.2,103.8,t);
    const mouthWidth = lerp(3.8,5.2,t);
    const mouthPath = `M${-mouthWidth},${mouthCornerY} Q0,${mouthCtrlY} ${mouthWidth},${mouthCornerY}`;
    const browOuterY = lerp(85.8,83.2,t), browMidY = lerp(82.8,81.8,t), browInnerY = lerp(84.2,84.6,t);
    const browL = `M-12.5,${browOuterY} Q-8.5,${browMidY} -5,${browInnerY}`;
    const browR = `M5,${browInnerY} Q8.5,${browMidY} 12.5,${browOuterY}`;
    const tearOpacity = clamp(1 - t*2.1), blushOpacity = lerp(.16,.72,t);

    girls.forEach(g => {
      g.mouth.setAttribute("d",mouthPath);
      g.browL.setAttribute("d",browL);
      g.browR.setAttribute("d",browR);
      g.tears.setAttribute("opacity",tearOpacity.toFixed(2));
      g.blush.forEach(el => el.setAttribute("opacity",blushOpacity.toFixed(2)));
    });

    const heartOpacity = clamp((t-.85)/.15);
    [dalalHeadHearts,ranaHeadHearts,rafeefHeadHearts].forEach(el => el.setAttribute("opacity",heartOpacity.toFixed(2)));
    joinedHandsHearts.setAttribute("opacity",clamp((t-.9)/.1).toFixed(2));
    floatingDecor.setAttribute("opacity",clamp((t-.55)/.4).toFixed(2));
    sceneSvg.classList.toggle("hearts-active",heartOpacity > .05);

    friendshipAura.style.opacity = (t*.95).toFixed(2);
    friendshipAura.style.transform = `translate(-50%,-50%) scale(${lerp(.55,1.18,t)})`;

    if (val >= 95) {
      stageCard.classList.add("together-glow");
      statusBadge.classList.add("happy");
      statusText.textContent = "Yayy together! ♡";
    } else if (val >= 55) {
      stageCard.classList.remove("together-glow");
      statusBadge.classList.remove("happy");
      statusText.textContent = "Almost there! ♡";
    } else if (val >= 20) {
      stageCard.classList.remove("together-glow");
      statusBadge.classList.remove("happy");
      statusText.textContent = "Getting closer...";
    } else {
      stageCard.classList.remove("together-glow");
      statusBadge.classList.remove("happy");
      statusText.textContent = "So far apart...";
    }

    if (val >= 50) {
      hugBtn.classList.add("active","hug-mode");
      apartBtn.classList.remove("active");
    } else {
      apartBtn.classList.add("active");
      hugBtn.classList.remove("active","hug-mode");
    }
  }

  const eyeGroups = [...document.querySelectorAll(".girl .eyes")];
  function scheduleBlink(eyeEl, minDelay, maxDelay) {
    const delay = minDelay + Math.random() * (maxDelay - minDelay);
    setTimeout(() => {
      eyeEl.style.transition = "transform 0.09s ease-in-out";
      eyeEl.style.transformOrigin = "center 92.5px";
      eyeEl.style.transform = "scaleY(0.12)";
      setTimeout(() => {
        eyeEl.style.transform = "scaleY(1)";
        scheduleBlink(eyeEl, minDelay, maxDelay);
      }, 115);
    }, delay);
  }
  eyeGroups.forEach((el, idx) => scheduleBlink(el, 2200 + idx * 550, 4600 + idx * 650));

  function animateTo(target) {
    if (animFrame) cancelAnimationFrame(animFrame);
    const start = currentValue, diff = target-start;
    if (Math.abs(diff)<.5) { slider.value=target; updateScene(target); return; }
    const duration=560, startTime=performance.now();
    function step(now) {
      const progress=clamp((now-startTime)/duration);
      const eased=1-Math.pow(1-progress,3);
      const next=start+diff*eased;
      slider.value=Math.round(next); updateScene(next);
      if (progress<1) animFrame=requestAnimationFrame(step);
      else { slider.value=target; updateScene(target); animFrame=null; }
    }
    animFrame=requestAnimationFrame(step);
  }

  slider.addEventListener("input", e => {
    if (animFrame) cancelAnimationFrame(animFrame);
    updateScene(Number(e.target.value));
  });
  hugBtn.addEventListener("click",()=>animateTo(100));
  apartBtn.addEventListener("click",()=>animateTo(0));
  updateScene(0);
  if (!buddiesRafId) tickBuddiesFollow();
})();
