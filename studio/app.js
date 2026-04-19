const form = document.getElementById("writer-form");
const outputSelect = document.getElementById("output-select");
const outputContent = document.getElementById("output-content");
const copyButton = document.getElementById("copy-output");
const downloadButton = document.getElementById("download-output");
const sampleButton = document.getElementById("load-sample");
const summarySlug = document.getElementById("summary-slug");
const summaryPlatform = document.getElementById("summary-platform");

let currentOutputs = {};
let currentSlug = "draft";

const sample = {
  topic: "10 Career Truths I Learned in My 40s",
  points: [
    "Your company is not responsible for your life",
    "The ability to explain results matters as much as the results",
    "Job changes can be career strategy",
    "Experience is accumulated skill, not just time",
    "Compensation reflects skill and negotiation",
    "Networks need to be built before you need them",
    "Weak English eventually creates a gap",
    "Skill is quiet but branding must be visible",
    "Your 30s compound into your 40s",
    "The moment you think it is too late is often the moment to begin"
  ].join("\n"),
  audience: "Mid-career professionals and managers",
  author: "Yangkyu Oh",
  language: "English",
  platform: "Substack",
  length: "Around 5,000 characters",
  tone: "Direct, practical, reflective",
  notes: "Make it feel hard-earned without sounding bitter."
};

sampleButton.addEventListener("click", () => {
  Object.entries(sample).forEach(([key, value]) => {
    document.getElementById(key).value = value;
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const topic = data.get("topic").trim();
  const points = lines(data.get("points"));
  const audience = (data.get("audience") || "").trim() || "General readers";
  const author = (data.get("author") || "").trim() || "Anonymous";
  const language = data.get("language");
  const platform = data.get("platform");
  const length = (data.get("length") || "").trim() || "Flexible";
  const tone = (data.get("tone") || "").trim() || "Clear and practical";
  const notes = (data.get("notes") || "").trim();

  currentSlug = slugify(topic);
  summarySlug.textContent = currentSlug;
  summaryPlatform.textContent = platform;

  currentOutputs = generateOutputs({
    topic,
    points,
    audience,
    author,
    language,
    platform,
    length,
    tone,
    notes,
    slug: currentSlug
  });

  renderSelect();
  showOutput(Object.keys(currentOutputs)[0]);
});

outputSelect.addEventListener("change", () => showOutput(outputSelect.value));

copyButton.addEventListener("click", async () => {
  const value = currentOutputs[outputSelect.value];
  if (!value) return;
  await navigator.clipboard.writeText(value);
  copyButton.textContent = "Copied";
  setTimeout(() => {
    copyButton.textContent = "Copy Current";
  }, 1200);
});

downloadButton.addEventListener("click", () => {
  const key = outputSelect.value;
  const value = currentOutputs[key];
  if (!value) return;
  const blob = new Blob([value], { type: "text/markdown;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${currentSlug}-${key}.md`;
  link.click();
  URL.revokeObjectURL(link.href);
});

function renderSelect() {
  outputSelect.innerHTML = "";
  Object.keys(currentOutputs).forEach((key) => {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = key;
    outputSelect.appendChild(option);
  });
}

function showOutput(key) {
  outputSelect.value = key;
  outputContent.textContent = currentOutputs[key] || "No output yet.";
}

function generateOutputs(input) {
  const bullets = input.points.map((point) => `- ${point}`).join("\n");
  const numberedSections = input.points
    .map((point, index) => {
      const title = cleanupTitle(point);
      return `## ${index + 1}. ${title}\n\n${buildParagraph(point, input, index)}`;
    })
    .join("\n\n");

  const intro = buildIntro(input);
  const closing = buildClosing(input);
  const subtitle = buildSubtitle(input);
  const cta = buildCta(input);

  return {
    "01_reference": `# Reference\n\n## Core Topic\n\n${input.topic}\n\n## Key Points\n\n${bullets}\n\n## Reader Frame\n\n- Audience: ${input.audience}\n- Language: ${input.language}\n- Platform: ${input.platform}\n- Length target: ${input.length}\n- Tone: ${input.tone}\n${input.notes ? `\n## Notes\n\n${input.notes}\n` : ""}`,
    "02_plan": `# Plan\n\n## Working Title\n\n${input.topic}\n\n## Format\n\n- Workflow: mini book-writer\n- Platform: ${input.platform}\n- Language: ${input.language}\n- Audience: ${input.audience}\n- Target length: ${input.length}\n- Tone: ${input.tone}\n\n## Structure\n\n### Opening\n\n- Hook the reader with a direct insight.\n- Frame the post around ${input.points.length} core ideas.\n\n### Main Body\n\n${input.points.map((point, index) => `${index + 1}. ${cleanupTitle(point)}`).join("\n")}\n\n### Closing\n\n- End with a clear takeaway.\n- Add a platform-ready CTA.`,
    "03_review_log": `# Review Log\n\n- Coverage: all supplied points are represented.\n- Format: optimized for ${input.platform}.\n- Tone check: ${input.tone}.\n- Audience fit: aimed at ${input.audience.toLowerCase()}.\n- Status: ready for draft polishing or direct posting.`,
    "04_manuscript": `# ${input.topic}\n\n## Author\n${input.author}\n\n## Introduction\n\n${intro}\n\n${numberedSections}\n\n## Closing\n\n${closing}`,
    "substack_post": `# ${input.topic}\n\n${subtitle}\n\n${intro}\n\n${numberedSections}\n\n${closing}\n\n${cta}`,
    "publishing_notes": `# Publishing Notes\n\n## Recommended Subtitle\n\n${subtitle}\n\n## Suggested Tags\n\n${suggestTags(input).map((tag) => `- ${tag}`).join("\n")}\n\n## CTA\n\n${cta}\n\n## Suggested Slug\n\n${input.slug}\n\n## File Paths\n\n- ${input.slug}/01_reference.md\n- ${input.slug}/02_plan.md\n- ${input.slug}/03_review_log.md\n- ${input.slug}/04_manuscript.md\n- ${input.slug}/substack_post_en.md`
  };
}

function buildIntro(input) {
  const opener =
    input.language === "Korean"
      ? `어떤 주제든 처음에는 단순해 보인다. 하지만 ${input.topic} 같은 이야기는 시간이 쌓일수록 더 복잡한 결을 드러낸다.`
      : `At first glance, a topic like "${input.topic}" can sound simple. But the longer you stay close to real work and real people, the more layered it becomes.`;
  const bridge =
    input.language === "Korean"
      ? `이 글은 ${input.audience}를 위해 핵심 포인트를 선명하게 정리한 mini book-writer 초안이다.`
      : `This draft is built for ${input.audience.toLowerCase()}, using a compact book-writer workflow that turns key ideas into a publishable structure.`;
  return `${opener}\n\n${bridge}`;
}

function buildParagraph(point, input, index) {
  const next = input.points[index + 1];
  if (input.language === "Korean") {
    return `${cleanupTitle(point)}는 말처럼 간단하지 않다. 실제 현장에서는 이 지점이 성과, 판단, 관계, 그리고 다음 기회를 가르는 기준이 되곤 한다. 그래서 단순한 주장으로 끝내지 말고, 왜 중요한지와 무엇을 바꿔야 하는지를 함께 짚는 편이 낫다.${next ? ` 그렇다면 다음으로는 ${cleanupTitle(next).toLowerCase()}도 함께 봐야 한다.` : ""}`;
  }
  return `${cleanupTitle(point)} sounds obvious once you have lived through it, but it rarely feels obvious early on. In practice, this is often where judgment, leverage, and future opportunity start to separate one person from another. That is why the point is not just to agree with it, but to ask what it should change in the way you work, decide, or position yourself.${next ? ` It also leads naturally to the next idea: ${cleanupTitle(next).toLowerCase()}.` : ""}`;
}

function buildClosing(input) {
  if (input.language === "Korean") {
    return `결국 중요한 것은 더 많은 정보를 아는 것이 아니라, 지금 아는 사실로 다음 선택을 바꾸는 일이다. ${input.topic}에 대한 이 초안도 바로 그 다음 선택을 더 선명하게 만들기 위한 출발점이다.`;
  }
  return `In the end, the real value is not in nodding along to familiar truths. It is in letting one clear insight change your next decision. That is where a topic like "${input.topic}" stops being content and starts becoming leverage.`;
}

function buildSubtitle(input) {
  if (input.language === "Korean") {
    return `핵심 포인트를 바탕으로 ${input.platform}에 바로 올릴 수 있게 정리한 mini book-writer 초안.`;
  }
  return `A compact book-writer draft built from your key points and shaped for ${input.platform}.`;
}

function buildCta(input) {
  if (input.language === "Korean") {
    return `이 글이 유익했다면 구독하고, 다음 글에서도 ${input.topic}처럼 실무에 바로 연결되는 인사이트를 받아보자.`;
  }
  return `If this resonated, subscribe for more practical writing shaped from real topics, clear structure, and useful next steps.`;
}

function suggestTags(input) {
  const base = {
    Substack: ["writing", "strategy", "professional development"],
    "Naver Blog": ["커리어", "자기계발", "실무인사이트"],
    "Generic Blog": ["insight", "strategy", "writing"]
  };
  return base[input.platform] || base["Generic Blog"];
}

function lines(value) {
  return value
    .split(/\n+/)
    .map((line) => line.trim().replace(/^[\-\d\.\)\s]+/, ""))
    .filter(Boolean);
}

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9가-힣\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

function cleanupTitle(value) {
  return value.replace(/\s+/g, " ").trim();
}
