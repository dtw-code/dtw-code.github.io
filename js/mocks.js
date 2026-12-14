/* HTML/CSS mock-ups shown as project previews (home cards + chest dialogs). */
window.MOCKS = {
    finance: `<div class="mock mock-finance" aria-hidden="true">
      <div class="sms"><b>HDFC Bank</b>Rs.250.00 debited at SWIGGY on 13-12<span class="mono">→ parsed · Food · unreviewed</span></div>
      <div class="phone">
        <div class="phone-top"><span>9:41</span><span>Dec</span></div>
        <div class="phone-bal"><small>Safe to spend this week</small><b>₹9,850</b><div class="phone-bar"><i></i></div></div>
        <div class="bubble me">can I afford a ₹6,000 thing this week?</div>
        <div class="bubble ai">Yes. After ₹4,200 in unpaid bills you'd still have ₹3,850 left.<span class="mono">safe_to_spend() · grounded ✓</span></div>
      </div>
    </div>`,
    holocron: `<div class="mock mock-holo" aria-hidden="true">
      <div class="holo-top"><span class="holo-input mono">handle: tourist_jr</span><span>1,284 submissions</span><span class="pill-ok mono">● ingested</span></div>
      <div class="holo-grid">
        <div class="holo-panel"><h4>Recurring mistakes</h4>
          <div class="bar-row"><span>Misread constr.</span><i style="width:92%"></i><span>62%</span></div>
          <div class="bar-row"><span>Off-by-one</span><i style="width:64%"></i><span>41%</span></div>
          <div class="bar-row"><span>Overflow</span><i style="width:40%"></i><span>23%</span></div>
          <div class="bar-row"><span>TLE greedy</span><i style="width:28%"></i><span>17%</span></div>
        </div>
        <div class="holo-panel"><h4>Time pressure</h4>
          <p class="holo-callout">Fails on tests 1–3 rise <b>2.4×</b> after minute 60 on 1500–1700 problems.</p>
          <svg class="holo-curve" viewBox="0 0 120 40" preserveAspectRatio="none"><polyline fill="none" stroke="#7c5cff" stroke-width="2" points="0,34 15,32 30,30 45,29 60,26 72,18 84,12 96,9 108,6 120,4"/><line x1="60" y1="0" x2="60" y2="40" stroke="#3a3550" stroke-dasharray="2 2"/></svg>
        </div>
      </div>
    </div>`,
    guardian: `<div class="mock mock-guard" aria-hidden="true">
      <div class="guard-head"><b>payment_failure_guard</b><span class="mono">exp #661</span></div>
      <div class="pipe">
        <span class="step done">watch ✓</span><span class="sep">→</span>
        <span class="step done">verdict ✓</span><span class="sep">→</span>
        <span class="step wait">approve?</span><span class="sep">→</span>
        <span class="step">PR</span><span class="sep">→</span>
        <span class="step">delete flag</span>
      </div>
      <div class="guard-row">
        <div class="guard-box">Variant is <span class="del">harmful</span><br><span class="mono">wilson_upper = −0.018</span><br>n = 4,812 · fresh ✓<br><span class="guard-approve">Approve roll-back</span></div>
        <div class="guard-box mono">app.py <span class="mono">+7</span> <span class="del">−89</span><br><span class="del">- if flag_on("payment…"):</span><br>tests: 42 passed → 42 passed</div>
      </div>
    </div>`,
    math: `<div class="mock mock-math" aria-hidden="true">
      <div class="duel">
        <div class="duel-score"><span>You <b>2</b></span><span class="duel-round">ROUND 3 / 3</span><span><b>1</b> Opp</span></div>
        <div class="duel-num">7</div>
        <div class="duel-timer"><i></i></div>
        <div class="duel-seq"><i class="on">4</i><i class="on">9</i><i class="on">2</i><i class="on">7</i><i>·</i><i>·</i><i>·</i><i>·</i></div>
      </div>
    </div>`,
    gitract: `<div class="mock mock-gi" aria-hidden="true">
      <div class="gi-cam">
        <div class="gi-frame">
          <span class="gi-fold f1"></span><span class="gi-fold f2"></span><span class="gi-fold f3"></span>
          <span class="gi-lesion"></span>
          <span class="gi-box"><b>Ulcer</b></span>
        </div>
        <span class="gi-time mono">frame 18,204 · 02:31:47</span>
      </div>
      <div class="gi-panel">
        <div class="gi-row"><span class="mono">Stage 1 · yolov8-cls</span><span class="gi-pill warn">abnormal</span></div>
        <div class="gi-row"><span class="mono">Stage 2 · yolov8</span><span class="gi-pill ok">ulcer</span></div>
        <div class="gi-strip">
          <i></i><i></i><i></i><i class="hit"></i><i></i><i></i><i></i><i></i>
        </div>
        <p class="gi-note mono">34,338 normal · 4,266 abnormal frames</p>
      </div>
    </div>`,
};
