// Eckling Pro's public page. It loads nothing from other sites, stores nothing and sends nothing.
(function () {
  "use strict";
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Smooth scrolling and a gentle rise as things come into view. The page reads fine without either.
  if (!calm && window.gsap && window.ScrollTrigger && window.Lenis) {
    gsap.registerPlugin(ScrollTrigger);
    var lenis = new Lenis({ autoRaf: true, anchors: { offset: -60 } });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.utils.toArray("[data-reveal]").forEach(function (item) {
      gsap.from(item, { opacity: 0, y: 22, duration: 0.5, ease: "power2.out", clearProps: "opacity,transform", scrollTrigger: { trigger: item, start: "top 94%", once: true } });
    });
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  }

  // The calculator: one Nasdaq micro contract is worth $2 for each point.
  var form = document.getElementById("calc");
  var result = document.getElementById("result");
  function price(id) {
    var text = document.getElementById(id).value.replace(/,/g, "").trim();
    var value = Number(text);
    return text && isFinite(value) && value > 0 ? value : null;
  }
  function dollars(points) {
    return "$" + (points * 2).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function line(parts, kind) {
    var p = document.createElement("p");
    if (kind) p.className = kind;
    parts.forEach(function (part) {
      if (typeof part === "string") return p.appendChild(document.createTextNode(part));
      var strong = document.createElement("strong");
      strong.className = part.kind;
      strong.textContent = part.text;
      p.appendChild(strong);
    });
    return p;
  }
  function work() {
    var buying = form.elements.side.value === "buy";
    var entry = price("start"), stop = price("stop"), target = price("target");
    var gain = function (value) { return buying ? value - entry : entry - value; };
    var lines = [];
    if (entry === null || stop === null) {
      lines.push(line(["Type a starting price and a stop price."]));
    } else if (gain(stop) >= 0) {
      lines.push(line(["When you " + (buying ? "buy" : "sell") + " first, the stop must be " + (buying ? "below" : "above") + " the starting price."], "warn"));
    } else {
      lines.push(line(["You could lose about ", { text: dollars(-gain(stop)), kind: "loss" }, " if the stop is hit."]));
      if (target !== null) {
        lines.push(gain(target) > 0
          ? line(["You could make about ", { text: dollars(gain(target)), kind: "gain" }, " if the target is hit."])
          : line(["The target must be " + (buying ? "above" : "below") + " the starting price."], "warn"));
      }
      lines.push(line(["You make money if the price goes " + (buying ? "up" : "down") + ". Fees aren't counted, and a fast market can do worse than your stop."], "small"));
    }
    result.replaceChildren.apply(result, lines);
  }
  form.addEventListener("input", work);
  form.addEventListener("change", work);
  work();
})();
