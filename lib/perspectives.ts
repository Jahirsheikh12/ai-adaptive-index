import type { Perspective } from "./constants";

export interface PerspectiveVerdict {
  shortHeadline: string;
  verdictParagraph: string;
  oneLiner: string;
}

function getBalanced(score: number, category: string): PerspectiveVerdict {
  if (score >= 90) {
    return {
      shortHeadline: "You're already living in the future",
      verdictParagraph: `With a score of ${score}, you're among the most AI-integrated developers out there. You've deeply woven AI into your workflow, and your learning pace keeps you ahead of the curve. That said, remember that tools evolve — staying curious is your real superpower.`,
      oneLiner: `Score: ${score} — ${category}. Already living in the AI-augmented future.`,
    };
  }
  if (score >= 75) {
    return {
      shortHeadline: "Strong foundation, keep pushing",
      verdictParagraph: `At ${score}, you're well-positioned for the AI era. You use AI tools meaningfully and maintain solid learning habits. The gap between you and the top tier is mostly about depth — going from using AI to shaping how your team uses it.`,
      oneLiner: `Score: ${score} — ${category}. Well-positioned and building momentum.`,
    };
  }
  if (score >= 60) {
    return {
      shortHeadline: "Ready to leverage, time to accelerate",
      verdictParagraph: `Your score of ${score} puts you in a solid position. You're aware of AI's impact and have started integrating it. The opportunity now is to go deeper — experiment with more use cases, build AI into your daily habits, and stay consistent with upskilling.`,
      oneLiner: `Score: ${score} — ${category}. Aware and ready to go deeper.`,
    };
  }
  if (score >= 40) {
    return {
      shortHeadline: "Aware, but there's ground to cover",
      verdictParagraph: `A score of ${score} means you're aware of the AI shift but haven't fully leaned in yet. That's okay — most developers are in this range. The key is intentional action: try one new AI tool this week, automate one task, read one article. Small steps compound.`,
      oneLiner: `Score: ${score} — ${category}. Aware of the shift, ready to act.`,
    };
  }
  return {
    shortHeadline: "Early days — the journey starts now",
    verdictParagraph: `At ${score}, you're at the beginning of your AI adaptation journey. This isn't a bad thing — it's an opportunity. The developers who thrive won't be those who started earliest, but those who learned most intentionally. Start small: use AI for code review, explore copilot tools, and stay curious.`,
    oneLiner: `Score: ${score} — ${category}. The journey starts now.`,
  };
}

function getOptimistic(score: number, category: string): PerspectiveVerdict {
  if (score >= 75) {
    return {
      shortHeadline: "You're a trailblazer 🌟",
      verdictParagraph: `${score} out of 100! You're not just adapting — you're leading. AI is a superpower multiplier for people like you. The future of dev is collaborative intelligence, and you're already there. Keep sharing what you learn with others.`,
      oneLiner: `Score: ${score} — ${category}. Leading the charge into AI-augmented dev.`,
    };
  }
  if (score >= 40) {
    return {
      shortHeadline: "Great potential ahead",
      verdictParagraph: `With a ${score}, you have a fantastic foundation to build on. AI tools are getting better every month, and the learning curve is getting friendlier. You're in the perfect position to ride this wave — a few focused weeks of exploration could dramatically shift your workflow.`,
      oneLiner: `Score: ${score} — ${category}. Huge runway for growth.`,
    };
  }
  return {
    shortHeadline: "Every expert was once a beginner",
    verdictParagraph: `Your ${score} is just a starting point, not a ceiling. The best part about the AI revolution? The tools are designed to make you more productive from day one. Start with an AI coding assistant and watch how it transforms your daily work.`,
    oneLiner: `Score: ${score} — ${category}. Starting fresh with unlimited upside.`,
  };
}

function getRealist(score: number, category: string): PerspectiveVerdict {
  if (score >= 75) {
    return {
      shortHeadline: "Ahead of the pack, for now",
      verdictParagraph: `${score} is strong — but AI moves fast. Today's edge becomes tomorrow's baseline. The real question isn't whether you use AI, but whether you're building skills that AI can't easily replicate: architectural thinking, stakeholder communication, and creative problem-solving.`,
      oneLiner: `Score: ${score} — ${category}. Strong today, but the bar keeps rising.`,
    };
  }
  if (score >= 40) {
    return {
      shortHeadline: "Middle of the road, which is crowded",
      verdictParagraph: `At ${score}, you're where most developers are — aware but not yet differentiated. The uncomfortable truth: this middle ground will get squeezed. Junior tasks get automated, senior expectations go up. The move is to pick a direction and go deep.`,
      oneLiner: `Score: ${score} — ${category}. In the pack — time to differentiate.`,
    };
  }
  return {
    shortHeadline: "Playing catch-up in a fast game",
    verdictParagraph: `A ${score} means you're behind the adoption curve. That's not fatal, but it is urgent. Companies are already restructuring around AI-augmented workflows. The window to adapt comfortably is narrowing. Start now — not next quarter, now.`,
    oneLiner: `Score: ${score} — ${category}. Behind the curve — urgency needed.`,
  };
}

function getBrutal(score: number, category: string): PerspectiveVerdict {
  if (score >= 75) {
    return {
      shortHeadline: "Congrats, you have a head start",
      verdictParagraph: `${score}. Not bad. But let's be real — you're competing with people who score higher AND have been shipping AI-native products for years. Your score means you're aware. What matters is what you build next. Stop optimizing your dotfiles and go ship something that matters.`,
      oneLiner: `Score: ${score} — ${category}. Good start. Now prove it.`,
    };
  }
  if (score >= 40) {
    return {
      shortHeadline: "Average is the new behind",
      verdictParagraph: `${score}. Welcome to the fat middle of the bell curve. While you've been deliberating whether to try Copilot, someone with half your experience just shipped a full-stack app using AI in a weekend. The market doesn't care about your potential — it cares about your output.`,
      oneLiner: `Score: ${score} — ${category}. Average. In a world that's accelerating.`,
    };
  }
  return {
    shortHeadline: "You're bringing a knife to a drone fight",
    verdictParagraph: `${score}. That's concerning. Not because AI will "replace" you tomorrow, but because the developers who ARE using AI are 2-5x more productive. That's not hype — that's pull request data. You're competing with augmented developers using unaugmented tools. Do the math.`,
    oneLiner: `Score: ${score} — ${category}. Unaugmented in an augmented world.`,
  };
}

function getCorporate(score: number, category: string): PerspectiveVerdict {
  if (score >= 75) {
    return {
      shortHeadline: "High alignment with strategic AI initiatives",
      verdictParagraph: `Per our assessment matrix, your score of ${score} indicates strong alignment with enterprise AI transformation objectives. You demonstrate the cross-functional competencies outlined in our Q4 workforce readiness framework. We recommend continued investment in your professional development pipeline. Please schedule a follow-up with your skip-level.`,
      oneLiner: `Score: ${score} — ${category}. "Exceeds expectations" in AI readiness.`,
    };
  }
  if (score >= 40) {
    return {
      shortHeadline: "Opportunities for growth identified",
      verdictParagraph: `Your assessment score of ${score} has been flagged for our Talent Acceleration Program. While you meet current baseline requirements, our predictive workforce models suggest upskilling in AI-adjacent competencies would maximize your career trajectory within the organization. An L&D specialist will reach out to discuss your PIP — sorry, PDP (Professional Development Plan).`,
      oneLiner: `Score: ${score} — ${category}. "Meets expectations" — for now.`,
    };
  }
  return {
    shortHeadline: "Strategic realignment recommended",
    verdictParagraph: `Following a comprehensive review of your AI readiness metrics (${score}/100), we regret to inform you that your current skill profile falls below the threshold established by our Digital Transformation Steering Committee. We strongly encourage you to leverage our complimentary LinkedIn Learning subscription before the next performance cycle. This is not a PIP. This is definitely not a PIP.`,
    oneLiner: `Score: ${score} — ${category}. "Needs improvement" per corporate framework.`,
  };
}

function getMeme(score: number, category: string): PerspectiveVerdict {
  if (score >= 75) {
    return {
      shortHeadline: "The AI whisperer has entered the chat",
      verdictParagraph: `${score}?! You probably have conversations with Claude about your feelings. Your commit messages are co-authored. You've automated your standup updates. Your rubber duck is now a GPT instance. Honestly? Respect. Just don't forget how to write a for loop without autocomplete.`,
      oneLiner: `Score: ${score} — ${category}. Probably dreams in token probabilities.`,
    };
  }
  if (score >= 40) {
    return {
      shortHeadline: "vibes: cautiously curious",
      verdictParagraph: `${score} — you've tried the AI tools, thought "that's pretty cool," then went back to writing code the old way. You're the developer equivalent of someone who owns a gym membership but goes twice a month. The potential is there. The discipline... we'll work on it.`,
      oneLiner: `Score: ${score} — ${category}. Has Copilot installed. Uses it for autocomplete.`,
    };
  }
  return {
    shortHeadline: "sir, this is a Wendy's",
    verdictParagraph: `${score}. You're out here writing code like it's 2019. No AI, no automation, just vibes and Stack Overflow. Bold strategy in a world where a 12-year-old can build a SaaS app using Claude during lunch break. But hey, at least you understand how malloc works. That'll be useful when you're teaching the robots.`,
    oneLiner: `Score: ${score} — ${category}. Still copying from Stack Overflow manually.`,
  };
}

export function getVerdict(
  score: number,
  category: string,
  perspective: Perspective
): PerspectiveVerdict {
  switch (perspective) {
    case "Optimistic":
      return getOptimistic(score, category);
    case "Realist":
      return getRealist(score, category);
    case "Brutal":
      return getBrutal(score, category);
    case "Corporate":
      return getCorporate(score, category);
    case "Meme":
      return getMeme(score, category);
    case "Balanced":
    default:
      return getBalanced(score, category);
  }
}
