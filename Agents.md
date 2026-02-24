🧠 Agents.md: Project Memory & Logic
🚀 Project DNA
Role: Antigravity AI (Orchestrator) & Codex 5.2 (Executor).

Primary Goal: Build a high-performance website using existing starter kit components.

Tech Stack: [Add your Framework e.g., Next.js 15, Vite, etc.]

Design Source: guide.md (Refer to this for colors, fonts, and spacing).

🛠️ Tooling & MCP Protocol
Filesystem: Always verify file existence before mkdir or touch.

Tavily: Use for documentation searches if llm.txt is missing.

Sequential Thinking: Use for multi-step refactors to avoid breaking the starter kit logic.

GitHub: Commit after every successful feature implementation with descriptive messages.

📋 Development Rules
Starter Kit First: Never "reinvent the wheel." If the starter kit has a Button or Card component, use it. Do not create CustomButton.tsx unless explicitly asked.

Token Efficiency:

Keep responses concise.

Use Codex 5.2 for heavy code generation.

Summarize long debugging sessions into this file under "Lessons Learned."

Do not repeat code I have already seen. If modifying a file, only show the changed lines (diff format) unless I ask for the full file.

If you find a library's llm.txt via Tavily, save the most important syntax rules to a docs/lib-name.md file locally.

Documentation: Always look for llm.txt via Tavily before writing code for a new library.

📝 Lessons Learned (Memory Bank)
This section is for the AI to update as you work. It prevents the AI from making the same mistake twice.

[Date]: [Example: "The starter kit's Tailwind config overrides 'primary' color; use 'brand-500' instead."]

[Date]: [Example: "Do not use 'lucide-react' icons, use the built-in Icon component from the kit."]