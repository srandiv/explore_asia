import { gsap } from "gsap";

// Observe individual rows so stacked mobile layouts reveal at their own pace.
const groups = "[data-reveal-group], .section-heading[data-animate]";
const targets = [
  "[data-animate]",
  `:is(${groups}) > :not(.sr-only, [hidden])`,
].join(", ");

function initReveals() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches || !("IntersectionObserver" in window)) return;

  // A slow download may have already exposed the hero. Avoid replaying it.
  const heroCopy = document.querySelector('[data-animate-trigger="load"]');
  const heroVisible = heroCopy && Number(getComputedStyle(heroCopy).opacity) > 0;
  const pending = new Set<HTMLElement>();
  const active = new Map<HTMLElement, gsap.core.Tween>();
  const observer = new IntersectionObserver((entries) => {
    // Stagger siblings only when they enter together, with a short cap for long lists.
    const counts = new Map<Element, number>();
    for (const entry of entries) {
      const element = entry.target as HTMLElement;
      if (!entry.isIntersecting || !pending.delete(element)) continue;
      observer.unobserve(element);
      element.classList.remove("reveal-pending");

      const parent = element.parentElement!;
      const hero = element.closest('[data-animate-trigger="load"]');
      const group = hero || parent;
      const index = counts.get(group) ?? 0;
      counts.set(group, index + 1);

      const media = (element.dataset.animate || parent.dataset.revealGroup) === "media";
      const mobile = window.innerWidth < 768;
      const delay = Number(element.dataset.animateDelay ?? index * (hero ? 0.105 : 0.075));
      const direction = element.dataset.animate;
      const x = mobile ? 0 : direction === "fade-left" ? 16 : direction === "fade-right" ? -16 : 0;
      const tween = gsap.from(element, {
        opacity: 0,
        y: mobile ? 14 : hero ? 28 : 22,
        x,
        ...(media ? {} : { filter: `blur(${mobile ? 5 : hero ? 10 : 7}px)` }),
        duration: hero ? 1.15 : media ? 1 : 0.9,
        delay: Math.min(delay, hero ? 0.35 : mobile ? 0.12 : 0.24),
        ease: "power2.out",
        onComplete() {
          active.delete(element);
          tween.revert();
        },
      });
      active.set(element, tween);
    }
  });

  for (const element of document.querySelectorAll<HTMLElement>(targets)) {
    if (element.matches(groups) || element.matches(":focus-within")) continue;
    if (heroVisible && element.closest('[data-animate-trigger="load"]')) continue;
    element.classList.add("reveal-pending");
    pending.add(element);
    observer.observe(element);
  }

  document.documentElement.classList.add("reveals-ready");

  // Keyboard navigation and motion preference changes take priority over entrances.
  document.addEventListener("focusin", (event) => {
    if (!(event.target instanceof Element)) return;
    for (let node: HTMLElement | null = event.target.closest(targets); node; node = node.parentElement) {
      if (pending.delete(node)) {
        observer.unobserve(node);
        node.classList.remove("reveal-pending");
      }
      active.get(node)?.revert();
      active.delete(node);
    }
  });

  reduced.addEventListener("change", () => {
    observer.disconnect();
    pending.forEach((element) => element.classList.remove("reveal-pending"));
    pending.clear();
    active.forEach((tween) => tween.revert());
    active.clear();
  }, { once: true });
}

initReveals();
