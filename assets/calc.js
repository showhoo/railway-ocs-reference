(function () {
  "use strict";

  var speedInput = document.getElementById("ocs-speed");
  var forceOut = document.getElementById("force-main");
  var forceRangeOut = document.getElementById("force-range");
  var alloyOut = document.getElementById("force-alloy");

  function updateForce() {
    if (!speedInput || !forceOut) return;
    var v = parseFloat(speedInput.value);
    if (!isFinite(v) || v < 10) v = 10;
    if (v > 400) v = 400;

    // EN 50367 mean contact force target for AC systems: Fm = 0.00097 * v^2 + 70 N
    var fm = 0.00097 * v * v + 70;
    var low = fm * 0.9;
    var high = fm * 1.1;

    forceOut.textContent = fm.toFixed(1) + " N";
    forceRangeOut.textContent =
      "±10% tolerance band: " + low.toFixed(1) + " N to " + high.toFixed(1) + " N";

    if (v <= 250) {
      alloyOut.textContent =
        "EN 50149 guidance: CuAg 0.1 alloy commonly serves lines up to ~250 km/h (100–150 mm² sections).";
    } else {
      alloyOut.textContent =
        "EN 50149 guidance: High-strength CuMg alloys are typically specified above 250 km/h.";
    }
  }

  var voltInput = document.getElementById("ins-voltage");
  var specInput = document.getElementById("ins-specific");
  var diamCheck = document.getElementById("ins-large-diam");
  var creepOut = document.getElementById("creep-main");
  var creepCorrOut = document.getElementById("creep-corr");
  var presetBtns = document.querySelectorAll("[data-specific]");

  function updateCreepage() {
    if (!voltInput || !specInput || !creepOut) return;
    var kv = parseFloat(voltInput.value);
    var mmPerKv = parseFloat(specInput.value);
    if (!isFinite(kv) || kv <= 0) kv = 25;
    if (!isFinite(mmPerKv) || mmPerKv <= 0) mmPerKv = 25;

    var baseMm = kv * mmPerKv;
    creepOut.textContent = Math.round(baseMm) + " mm";

    if (diamCheck && diamCheck.checked) {
      var minCorr = Math.round(baseMm * 1.1);
      var maxCorr = Math.round(baseMm * 1.2);
      creepCorrOut.textContent =
        "Large diameter (>500 mm) adjusted (+10% to +20% per IEC TS 60815): " +
        minCorr +
        " mm to " +
        maxCorr +
        " mm";
    } else {
      creepCorrOut.textContent =
        "Unadjusted nominal length. Check voltage basis (phase-to-earth USCD vs. legacy phase-to-phase IEC 815).";
    }
  }

  if (speedInput) {
    speedInput.addEventListener("input", updateForce);
    updateForce();
  }

  if (voltInput && specInput) {
    voltInput.addEventListener("input", updateCreepage);
    specInput.addEventListener("input", updateCreepage);
    if (diamCheck) diamCheck.addEventListener("change", updateCreepage);
    presetBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        specInput.value = btn.getAttribute("data-specific");
        presetBtns.forEach(function (b) {
          b.classList.remove("is-active");
        });
        btn.classList.add("is-active");
        updateCreepage();
      });
    });
    updateCreepage();
  }
})();
